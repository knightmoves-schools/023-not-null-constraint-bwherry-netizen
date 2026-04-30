const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
function runScript(db, script) {
  const sql = fs.readFileSync(script, 'utf8');
  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}
function tableExistsInDatabase(db, tableName) {
    return new Promise((resolve, reject) => {
      db.get(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`, [tableName], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(!!row); 
        }
      });
    });
  }
function getColumns(db, tableName) {
    return new Promise((resolve, reject) => {
      const sql = `PRAGMA table_info(${tableName});`;
      db.all(sql, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows); 
        }
      });
    });
  }
describe('the SQL in the `exercise.sql` file', () => {
  let db;
  let cleanup;
  let scriptPath;

  beforeAll(async () => {
    const dbPath = path.resolve(__dirname, '..', 'lesson23.db');
    scriptPath = path.resolve(__dirname, '..', 'exercise.sql'); 
    cleanup = path.resolve(__dirname, './cleanup.sql');
    db = new sqlite3.Database(dbPath);
    await runScript(db, cleanup);
  });
  afterAll(async () => {
    await runScript(db, cleanup);
    db.close();
  });
  test('Should have a table named Students with specified columns and NOT NULL constraints', async () => {
  await runScript(db, scriptPath);
  const tableName = "Students";
  const tableExists = await tableExistsInDatabase(db, tableName);
  expect(tableExists).toBe(true);
  const columnInfo = await getColumns(db, tableName);
  const expectedColumnNames = ['ID', 'FIRST_NAME', 'LAST_NAME', 'AGE', 'GRADE_LEVEL', 'EMAIL', 'ADDRESS'];
  const existingColumnNames = columnInfo.map(row => row.name);
  expect(expectedColumnNames.sort()).toStrictEqual(existingColumnNames.sort());
  const expectedNotNullColumns = ['ID', 'FIRST_NAME', 'LAST_NAME', 'AGE', 'GRADE_LEVEL'];
  const notNullColumns = columnInfo.filter((column) => column.notnull === 1).map(row => row.name);
  expect(expectedNotNullColumns.sort()).toStrictEqual(notNullColumns.sort());
});
});
