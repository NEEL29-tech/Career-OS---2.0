const express = require("express")
const router = express.Router()
const authorizeRoles=require("../middleware/authorizeRoles")
const {registerStudent ,loginStudent ,getMe}= require("../controllers/authController")
const protect = require("../middleware/authMiddleware")
//public routes 
router.post("/register",registerStudent)
router.post("/login",loginStudent)

//protected routes
router.get("/me",protect,getMe)
router.get("/admin-test",
    protect,
    authorizeRoles("admin"),
    (req,res)=>{
        res.status(200).json({
            success:true,
            message:"Welcome Admin!!Access Granted"
        })
    }
)
module.exports= router