# Backend comparison (illustrative equivalent health endpoints)

Selected Cloudflare Worker, native Fetch API (same request/response abstraction as `worker/src/index.ts`):
```ts
export default { async fetch(req: Request): Promise<Response> {
  if (req.method === 'GET' && new URL(req.url).pathname === '/health')
    return Response.json({status:'ok'});
  return new Response('Not found',{status:404});
}};
```
Alternative Node.js + Express (requires Express and a listening server; not installed or measured here):
```ts
import express from 'express';
const app=express();
app.get('/health', (_req,res)=>res.json({status:'ok'}));
app.listen(3000);
```
Both can expose JSON APIs. Worker fits the existing D1 binding and static assets, with managed execution; Express offers Node ecosystem/hosting portability but requires server lifecycle and database connectivity. These are comparison examples, not new production endpoints or benchmark results.
