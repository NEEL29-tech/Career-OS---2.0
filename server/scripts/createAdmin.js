require("dotenv").config()

const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const connectDB = require("../src/config/db")
const User = require("../src/models/User")

const createAdmin = async()=>{
    try{
        const {ADMIN_NAME,ADMIN_EMAIL,ADMIN_PASSWORD} = process.env

        if(!ADMIN_NAME||!ADMIN_EMAIL||!ADMIN_PASSWORD){
            throw new Error("Admin Credentials are missing in .env")
        }
        await connectDB()

        const email = ADMIN_EMAIL.trim().toLowerCase()

        const existingAdmin = await User.findOne({email})

        if(existingAdmin)
        {
            console.log("An Account With this Email ALready Exists")
            return;
        }

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD,12)

        await User.create({
            name:ADMIN_NAME,
            email,
            password:hashedPassword,
            role:"admin"
        })
        console.log("Career OS ADMIN Created Successfully !!")
    }
    catch(error)
    {
        console.error("Admin Creation Failed:",error.message)
        process.exitCode=1;
    }
    finally{
        await mongoose.disconnect()
    }
}
module.exports = createAdmin()