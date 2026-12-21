const mongoose = require("mongoose");
const connectDB= async()=>{
        try{
            await mongoose.connect(process.env.MONGO_URI);
            console.log("Mongo DB connected Succesfully")
        }catch(error)
        {
            console.log("MongoDB connextion Failed:",error.message)
            process.exit(1)
        }
        
}
module.exports=connectDB