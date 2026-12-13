import initSqlJs from "sql.js";
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";

const require=createRequire(import.meta.url);
const projectRoot=fileURLToPath(new URL("../../",import.meta.url));
const databasePath=path.resolve(process.env.SQLITE_PATH||path.join(projectRoot,"data","student-management.sqlite"));
const wasmPath=require.resolve("sql.js/dist/sql-wasm.wasm");
const SQL=await initSqlJs({locateFile:()=>wasmPath});

fs.mkdirSync(path.dirname(databasePath),{recursive:true});
const database=fs.existsSync(databasePath)
 ?new SQL.Database(new Uint8Array(fs.readFileSync(databasePath)))
 :new SQL.Database();

database.run("PRAGMA foreign_keys = ON");
database.run(`
 CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK(length(name) <= 80),
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
 );
 CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK(length(name) <= 100),
  roll_number TEXT NOT NULL COLLATE NOCASE UNIQUE,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  marks_subject TEXT NOT NULL DEFAULT 'General',
  marks_score REAL NOT NULL CHECK(marks_score >= 0 AND marks_score <= 100),
  enrolled_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
 );
`);

function persist(){
 const temporaryPath=`${databasePath}.tmp`;
 fs.writeFileSync(temporaryPath,Buffer.from(database.export()));
 fs.renameSync(temporaryPath,databasePath);
}

export function all(sql,params=[]){
 const statement=database.prepare(sql);
 try{
  statement.bind(params);
  const rows=[];
  while(statement.step()) rows.push(statement.getAsObject());
  return rows;
 }finally{
  statement.free();
 }
}

export function get(sql,params=[]){
 return all(sql,params)[0]||null;
}

export function run(sql,params=[]){
 database.run(sql,params);
 const changes=database.getRowsModified();
 const lastInsertRowid=get("SELECT last_insert_rowid() AS id")?.id;
 persist();
 return {changes,lastInsertRowid};
}

persist();
