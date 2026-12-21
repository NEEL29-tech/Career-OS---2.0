
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken")

const registerStudent = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. Validate Fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide the name, email and password."
            });
        }

        // 2. Password Length
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long."
            });
        }

        // 3. Normalize Email
        const normalizedEmail = email.trim().toLowerCase();

        // 4. Check Existing User
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        // 5. Hash Password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 6. Create Student Account
        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "student"
        });

        // 7. Send Response
        return res.status(201).json({
            success: true,
            message: "Student registered successfully!",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

const loginStudent = async(req,res)=>
{
    try{
        const {email , password}=req.body

        //1. validate input
        if(!email ||!password)
        {
            return res.status(400).json({
                success:false,
                message:"Email and Password are required"
            })
        }
        //2. Find Student and include password
        const user = await User.findOne({
            email:email.trim().toLowerCase()
        }).select("+password");

        if(!user)
        {
            return res.status(401).json({
                success:false,
                message:"Invalid EMAIL OR PASSWORD"
            })
        }
        //3 check Account Status
        if(!user.isActive)
        {
            return res.status(403).json({
                success:false,
                message:"Your Account is Inactive"
            })
        }
        //4. check password
        const isPasswordCorrect = await bcrypt.compare(password,user.password)

        if(!isPasswordCorrect)
        {
            return res.status(401).json({
                success:false,
                message:"Inalid Email or Passowrd"
            })
        }

        //5. Generate JWT token
        const token = jwt.sign(
            {
                userId:user._id,
                role:user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn:process.env.JWT_SECRET_IN||"1d"
            }
        )

        //6. send response
        return res.status(200).json({
            success:true,
            message: `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} Login Successful!`,
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        })
    }
    catch(error){
        console.error("Login Error:",error)

        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        })
    }
}

const getMe = async(req,res)=>
{
    try{
        return res.status(200).json({
            success:true,
            message:"User Prfofile Fetched Succesfully!",
            user:{
                id:req.user._id,
                name:req.user.name,
                email:req.user.email,
                role:req.user.role
            }
        })
        
    }
    catch(error)
        {
            return res.status(500).json({
                success:false,
                message:"Internal Server Error"
            })
        }
}
module.exports = { registerStudent ,loginStudent,getMe };
