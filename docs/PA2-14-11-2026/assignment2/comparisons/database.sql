-- Selected: SQLite / Cloudflare D1. Run in a disposable SQLite database.
CREATE TABLE IF NOT EXISTS demo_best(child_id TEXT, puzzle_id TEXT, best_score INTEGER CHECK(best_score BETWEEN 0 AND 100), PRIMARY KEY(child_id,puzzle_id));
INSERT INTO demo_best VALUES ('child-demo','maze/one',80)
ON CONFLICT(child_id,puzzle_id) DO UPDATE SET best_score=MAX(demo_best.best_score,excluded.best_score);
INSERT INTO demo_best VALUES ('child-demo','maze/one',50)
ON CONFLICT(child_id,puzzle_id) DO UPDATE SET best_score=MAX(demo_best.best_score,excluded.best_score);
SELECT best_score FROM demo_best; -- expected 80
