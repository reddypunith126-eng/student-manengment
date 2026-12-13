import {all,get,run} from "../db.js";

function mapStudent(row){
 if(!row)return null;
 return {
  _id:String(row.id),
  name:row.name,
  rollNumber:row.roll_number,
  email:row.email,
  marks:{subject:row.marks_subject,score:row.marks_score},
  enrolledAt:row.enrolled_at,
  isActive:Boolean(row.is_active),
  createdAt:row.created_at,
  updatedAt:row.updated_at
 };
}

export function list({page,limit,search,isActive,sortKey,sortOrder}){
 const conditions=[];
 const params=[];
 if(search){
  const term=search.replace(/[\\%_]/g,"\\$&");
  conditions.push("(name LIKE ? ESCAPE '\\' OR roll_number LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\')");
  params.push(`%${term}%`,`%${term}%`,`%${term}%`);
 }
 if(isActive!==null){
  conditions.push("is_active = ?");
  params.push(isActive?1:0);
 }
 const where=conditions.length?`WHERE ${conditions.join(" AND ")}`:"";
 const total=get(`SELECT COUNT(*) AS count FROM students ${where}`,params).count;
 const columns={name:"name",rollNumber:"roll_number",email:"email",createdAt:"created_at","marks.score":"marks_score"};
 const sortColumn=columns[sortKey]||"created_at";
 const rows=all(
  `SELECT * FROM students ${where} ORDER BY ${sortColumn} ${sortOrder} LIMIT ? OFFSET ?`,
  [...params,limit,(page-1)*limit]
 );
 return {students:rows.map(mapStudent),total};
}

export function findById(id){
 return mapStudent(get("SELECT * FROM students WHERE id = ?",[id]));
}

export function create(student){
 const {lastInsertRowid}=run(
  `INSERT INTO students (name, roll_number, email, marks_subject, marks_score, is_active)
   VALUES (?, ?, ?, ?, ?, ?)`,
  [
   student.name.trim(),
   student.rollNumber.trim().toUpperCase(),
   student.email.trim().toLowerCase(),
   student.marks?.subject?.trim()||"General",
   Number(student.marks.score),
   student.isActive===undefined||student.isActive?1:0
  ]
 );
 return findById(lastInsertRowid);
}

export function update(id,changes){
 const columns=[];
 const values=[];
 const fields={
  name:["name",value=>value.trim()],
  rollNumber:["roll_number",value=>value.trim().toUpperCase()],
  email:["email",value=>value.trim().toLowerCase()],
  isActive:["is_active",value=>value?1:0]
 };
 for(const [key,[column,normalize]] of Object.entries(fields)){
  if(Object.hasOwn(changes,key)){
   columns.push(`${column} = ?`);
   values.push(normalize(changes[key]));
  }
 }
 if(changes.marks&&Object.hasOwn(changes.marks,"subject")){
  columns.push("marks_subject = ?");
  values.push(changes.marks.subject.trim());
 }
 if(changes.marks&&Object.hasOwn(changes.marks,"score")){
  columns.push("marks_score = ?");
  values.push(Number(changes.marks.score));
 }
 if(!columns.length)return findById(id);
 columns.push("updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')");
 run(`UPDATE students SET ${columns.join(", ")} WHERE id = ?`,[...values,id]);
 return findById(id);
}

export function remove(id){
 return run("DELETE FROM students WHERE id = ?",[id]).changes>0;
}
