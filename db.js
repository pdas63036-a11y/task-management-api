const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./taskmanager.db', (err) => {
  if (err) {
    console.log(err.message);
  } else {
    console.log('Connected to SQLite Database');
  }
});

db.run(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT,
  email TEXT UNIQUE,
  password TEXT
)
`);

db.run(`
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  description TEXT,
  status TEXT,
  priority TEXT,
  userId INTEGER
)
`);

module.exports = db;