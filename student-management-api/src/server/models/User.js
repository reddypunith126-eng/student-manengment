import {get,run} from "../db.js";

export function findByEmail(email){
 return get("SELECT id, name, email, password FROM users WHERE email = ?",[email]);
}

export function findById(id){
 return get("SELECT id, name, email FROM users WHERE id = ?",[id]);
}

export function create({name,email,password}){
 const {lastInsertRowid}=run(
  "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
  [name.trim(),email.toLowerCase(),password]
 );
 return findById(lastInsertRowid);
}
