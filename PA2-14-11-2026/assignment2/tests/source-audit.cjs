// Runs real repository TypeScript modules with Node SQLite as a local D1 test double.
// Not a Wrangler/Cloudflare or browser end-to-end test.
const {test}=require('node:test'); const assert=require('node:assert/strict');
const fs=require('node:fs'); const path=require('node:path'); const {DatabaseSync}=require('node:sqlite');
let ts; try {ts=require(path.join(process.env.KIDSCODE_ROOT || path.resolve(__dirname,'../..'),'worker/node_modules/typescript'))} catch {ts=require('typescript')}
require.extensions['.ts']=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const root=path.resolve(process.env.KIDSCODE_ROOT || path.join(__dirname,'../..')); const get=p=>require(path.join(root,p));
const classes=get('worker/src/services/classes.ts'), score=get('worker/src/services/scoring.ts'), auth=get('worker/src/auth/authorize.ts');
const session=get('worker/src/auth/session.ts'), cryptoUtil=get('worker/src/auth/crypto.ts');
const {compileWorkspace}=get('spa/src/engine/interpreter.ts'); const {Runner}=get('spa/src/engine/runner.ts');
const {attemptBody,httpAttemptsClient,AttemptError}=get('spa/src/engine/attempts.ts');
const {stopsFromQuery}=get('spa/src/ui/nav.ts'); const proto=get('spa/src/python/protocol.ts');
function fixture(t){
 const sql=new DatabaseSync(':memory:'); t.after(()=>sql.close());
 for(const f of fs.readdirSync(path.join(root,'worker/migrations')).filter(f=>f.endsWith('.sql')).sort()){
  sql.exec('BEGIN'); try{sql.exec(fs.readFileSync(path.join(root,'worker/migrations',f),'utf8'));sql.exec('COMMIT')}catch(e){sql.exec('ROLLBACK');throw e}
 }
 const prepare=q=>{let args=[];const numbered=/\?\d+/.test(q);const stmt=sql.prepare(numbered?q.replace(/\?(\d+)/g,':p$1'):q);const params=()=>numbered?[Object.fromEntries(args.map((v,i)=>[':p'+(i+1),v]))]:args; const run=()=>stmt.run(...params());return {bind(...v){args=v;return this},async first(){return stmt.get(...params())??null},async all(){return {results:stmt.all(...params())}},async run(){return {success:true,meta:run()}},_run:run}};
 const DB={prepare,async batch(stmts){sql.exec('BEGIN');try{const out=stmts.map(s=>({success:true,meta:s._run()}));sql.exec('COMMIT');return out}catch(e){sql.exec('ROLLBACK');throw e}}};
 const env={DB,ALLOW_LOCAL_CONTENT:'1',ENVIRONMENT:'development'};
 for(const [id,role] of [['admin','admin'],['mgr','manager'],['t1','teacher'],['t2','teacher'],['p1','parent'],['p2','parent']])sql.prepare('INSERT INTO users (id,role,name,username,password_hash,must_change_password,created_at) VALUES (?,?,?,?,?,0,0)').run(id,role,id,id,'unused');
 sql.exec("INSERT INTO children(id,parent_id,name) VALUES ('c1','p1','Child 1'),('c2','p2','Child 2'); INSERT INTO tribes(id) VALUES ('maze'); INSERT INTO puzzles(ref,tribe_id,id,label) VALUES ('maze/one','maze','one','in-class'); INSERT INTO levels(lesson_pk,id,title,position) SELECT pk,'level_a','Level A',1 FROM lessons WHERE course_id='sample'; INSERT INTO stops(level_pk,position,type,ref_id,label) SELECT pk,1,'puzzle','maze/one','in-class' FROM levels WHERE id='level_a';");
 const ctx=(id,role)=>({env,caller:{id,role,mustChangePassword:false}});
 return {sql,env,ctx,manager:ctx('mgr','manager'),teacher:ctx('t1','teacher'),other:ctx('t2','teacher'),parent:ctx('p1','parent'),parent2:ctx('p2','parent')};
}
async function makeClass(f,child='c1'){const {classId}=await classes.createClass(f.manager,{name:'Class A',teacherId:'t1',courseIds:['sample']}); await classes.addStudent(f.manager,classId,child);return classId}
const status=n=>e=>e.status===n;
test('A2-01 class starts locked and has an enrolled child',async t=>{const f=fixture(t),id=await makeClass(f);assert.equal((await classes.listClassCourses(f.teacher,id))[0].active,false);assert.equal((await classes.roster(f.teacher,id))[0].childId,'c1')});
test('A2-02 parent cannot create class',async t=>{const f=fixture(t);await assert.rejects(classes.createClass(f.parent,{name:'X',teacherId:'t1'}),status(403))});
test('A2-03 course activation rejects unrelated teacher, then allows assigned teacher',async t=>{const f=fixture(t),id=await makeClass(f);await assert.rejects(classes.setCourseActive(f.other,id,'sample',{active:true}),status(403));assert.equal((await classes.setCourseActive(f.teacher,id,'sample',{active:true})).active,true)});
test('A2-04 roster reassignment revokes old teacher',async t=>{const f=fixture(t),id=await makeClass(f);await classes.updateClass(f.manager,id,{teacherId:'t2'});await assert.rejects(classes.roster(f.teacher,id),status(403));assert.equal((await classes.roster(f.other,id)).length,1)});
test('A2-05 locked puzzle rejects attempt',async t=>{const f=fixture(t);await makeClass(f);await assert.rejects(score.submitAttempt(f.parent,'c1',{puzzleId:'maze/one',passed:true,score:100}),status(403))});
test('A2-06 best score monotonic; failed attempt leaves it unchanged',async t=>{const f=fixture(t),id=await makeClass(f);await classes.setCourseActive(f.teacher,id,'sample',{active:true});for(const [passed,n,expected] of [[true,80,80],[true,50,80],[false,100,80],[true,100,100]])assert.equal((await score.submitAttempt(f.parent,'c1',{puzzleId:'maze/one',passed,score:n})).bestScore,expected)});
test('A2-07 rejects score outside range and non-integer',async t=>{const f=fixture(t);for(const n of [-1,101,2.5])await assert.rejects(score.submitAttempt(f.parent,'c1',{puzzleId:'maze/one',passed:true,score:n}),status(400))});
test('A2-08 other parent cannot read or submit',async t=>{const f=fixture(t);await assert.rejects(score.childScores(f.parent2,'c1'),status(403));await assert.rejects(score.submitAttempt(f.parent2,'c1',{puzzleId:'maze/one',passed:true,score:100}),status(403))});
test('A2-09 class score grid contains only roster; other teacher denied',async t=>{const f=fixture(t),id=await makeClass(f);await assert.rejects(score.classScores(f.other,id),status(403));const grid=await score.classScores(f.teacher,id);assert.deepEqual(grid.rows.map(r=>r.childId),['c1']);assert.deepEqual(grid.rows[0].scores,{})});
const move={type:'move_forward'},sem={move_forward:{kind:'action',action:'move_forward'}};
const ws=(...blocks)=>({blocks:{blocks}});
test('A2-10 interpreter runs flag stack and ignores loose blocks',()=>{const p=compileWorkspace(ws({type:'when_flag',next:{block:move}},move),sem);assert.deepEqual([...p.handlers.flag(()=>false)].map(a=>a.type),['move_forward']);assert.equal(p.main(()=>false).next().done,true)});
test('A2-11 interpreter rejects unknown block',()=>assert.throws(()=>compileWorkspace(ws({type:'not_a_block'}),sem),/Unsupported block/));
test('A2-12 continuation uses local next and rejects external URL',()=>{const q=new URLSearchParams({pos:'1',next:'https://other.example'});q.append('stop','p:/one');q.append('stop','p:/two');assert.equal(stopsFromQuery(q).next,'/two')});
test('A2-13 attempts client submits canonical ref and handles HTTP rejection',async()=>{const c=httpAttemptsClient('/api','test-token',async (url,opt)=>{assert.equal(url,'/api/children/c1/attempts');assert.equal(JSON.parse(opt.body).puzzleId,'maze/one');return new Response(null,{status:403})});await assert.rejects(c.submit('c1',attemptBody('maze/one',true,80)),e=>e instanceof AttemptError&&e.status===403)});
test('A2-14 Python shared-channel text round trip (not interpreter execution)',()=>{const ch=proto.channelOf(new SharedArrayBuffer(proto.SAB_BYTES));const x='{"type":"move_forward"}';assert.equal(proto.getText(ch.w2m,proto.putText(ch.w2m,x)),x)});
test('A2-15 dashboard cookie security attributes and CSRF check',()=>{const c=session.setSessionCookie('sample');for(const attr of ['HttpOnly','Secure','SameSite=Lax'])assert.ok(c.includes(attr));assert.throws(()=>session.assertSameOrigin(new Request('https://kids.example/classes',{method:'POST',headers:{Origin:'https://other.example'}}),'cookie'),status(403))});
test('A2-16 hashed token is stored, not plaintext; actual login and expiry',async t=>{const f=fixture(t);const hash=await cryptoUtil.hashPassword('test-password');f.sql.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hash,'p1');const result=await session.login(f.env,'p1','test-password');const row=f.sql.prepare('SELECT token_hash FROM sessions WHERE user_id=?').get('p1');assert.notEqual(row.token_hash,result.token);assert.equal((await session.authenticate(f.env,result.token)).id,'p1');f.sql.exec('UPDATE sessions SET expires_at=0');await assert.rejects(session.authenticate(f.env,result.token),status(401))});
