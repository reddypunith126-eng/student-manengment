import {Router} from "express";
import {body} from "express-validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as User from "../models/User.js";
import {validate} from "../middleware/validate.js";
import {requireAuth} from "../middleware/auth.js";
const router=Router();
const issueToken=user=>jwt.sign({id:user.id,email:user.email},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||"7d"});
router.post("/register",[body("name").trim().notEmpty().withMessage("Name is required"),body("email").isEmail().normalizeEmail(),body("password").isLength({min:6}).withMessage("Password must be at least 6 characters"),validate],async(req,res,next)=>{
 try{const {name,email,password}=req.body;if(User.findByEmail(email))return res.status(409).json({success:false,message:"Email already registered"});
 const user=User.create({name,email,password:await bcrypt.hash(password,12)});
 res.status(201).json({success:true,token:issueToken(user),user:{id:user.id,name:user.name,email:user.email}});
 }catch(e){next(e);}
});
router.post("/login",[body("email").isEmail().normalizeEmail(),body("password").notEmpty(),validate],async(req,res,next)=>{
 try{const user=User.findByEmail(req.body.email);
 if(!user||!await bcrypt.compare(req.body.password,user.password))return res.status(401).json({success:false,message:"Invalid email or password"});
 res.json({success:true,token:issueToken(user),user:{id:user.id,name:user.name,email:user.email}});
 }catch(e){next(e);}
});
router.get("/me",requireAuth,(req,res,next)=>{try{const user=User.findById(req.user.id);if(!user)return res.status(404).json({success:false,message:"User not found"});res.json({success:true,user});}catch(e){next(e);}});
export default router;
