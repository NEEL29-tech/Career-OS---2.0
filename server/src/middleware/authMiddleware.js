const jwt = require("jsonwebtoken")
const User = require("../models/User")

const protect = async (req,res,next)=>{
    try{
        //1 Get Token Frm request headers
        const authHeader=req.headers.authorization

        if(!authHeader ||!authHeader.startsWith("Bearer "))
        {
            return res.status(401).json({
                success:false,
                message:"Not Authorized. No Token Provided"
            })
        }
        //2. Extract Token
        const token = authHeader.split(" ")[1]

        //3. Verify Token
        const decoded = jwt.verify(token,process.env.JWT_SECRET)

        //4.find user
        const user = await User.findById(decoded.userId)

        if(!user||!user.isActive)
        {
            return res.status(401).json({
                success:false,
                message:"User Not Found or Account Inactvie"
            })
        }
        //5 Attach User Request
        req.user=user

        //6. Continue to next middlwware/controller
        next();
    }
    catch(error)
    {
        return res.status(401).json({
            success:false,
            message:"Invalid Or Expired Token"
        })
    }
}

module.exports=protect