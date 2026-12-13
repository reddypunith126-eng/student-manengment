import {Router} from "express";
import {body,param,query} from "express-validator";
import * as Student from "../models/Student.js";
import {requireAuth} from "../middleware/auth.js";
import {validate} from "../middleware/validate.js";
const router=Router();
router.use(requireAuth);
const studentRules=[
 body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
 body("rollNumber").optional().trim().notEmpty().withMessage("Roll number cannot be empty"),
 body("email").optional().isEmail().normalizeEmail(),
 body("marks.score").optional().isFloat({min:0,max:100}).withMessage("Score must be between 0 and 100"),
 body("marks.subject").optional().trim(),
 body("isActive").optional().isBoolean(),
 validate
];
const idRule=[param("id").isInt({min:1}).withMessage("Invalid student id"),validate];
router.get("/",async(req,res,next)=>{
 try{
  const page=Math.max(parseInt(req.query.page)||1,1),limit=Math.min(Math.max(parseInt(req.query.limit)||10,1),100);
  const search=typeof req.query.search==="string"?req.query.search.trim():"";
  const isActive=req.query.isActive==="true"?true:req.query.isActive==="false"?false:null;
  const sortKey=["name","rollNumber","email","createdAt","marks.score"].includes(req.query.sort)?req.query.sort:"createdAt";
  const {students,total}=Student.list({page,limit,search,isActive,sortKey,sortOrder:req.query.order==="asc"?"ASC":"DESC"});
  res.json({success:true,data:students,total,page,limit,totalPages:Math.ceil(total/limit)});
 }catch(e){next(e);}
});
router.get("/:id",idRule,(req,res,next)=>{try{const student=Student.findById(req.params.id);if(!student)return res.status(404).json({success:false,message:"Student not found"});res.json({success:true,data:student});}catch(e){next(e);}});
router.post("/",[
 body("name").trim().notEmpty(),body("rollNumber").trim().notEmpty(),body("email").isEmail().normalizeEmail(),
 body("marks.score").isFloat({min:0,max:100}),body("marks.subject").optional().trim(),validate
],(req,res,next)=>{try{const student=Student.create(req.body);res.status(201).json({success:true,data:student});}catch(e){next(e);}});
router.put("/:id",idRule,studentRules,(req,res,next)=>{try{const student=Student.update(req.params.id,req.body);if(!student)return res.status(404).json({success:false,message:"Student not found"});res.json({success:true,data:student});}catch(e){next(e);}});
router.patch("/:id",idRule,studentRules,(req,res,next)=>{try{const student=Student.update(req.params.id,req.body);if(!student)return res.status(404).json({success:false,message:"Student not found"});res.json({success:true,data:student});}catch(e){next(e);}});
router.delete("/:id",idRule,(req,res,next)=>{try{if(!Student.remove(req.params.id))return res.status(404).json({success:false,message:"Student not found"});res.status(204).end();}catch(e){next(e);}});
export default router;
