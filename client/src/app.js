const cors  = require("cors");
const app=express();

// *Middleware
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true

}));

app.use(express.json());

// Basic API route
app.get("/api/v1/health",(req,res)=>
{
    res.status(200).json({
        success:true,
        message:"CareerOS API is running succesfully."
    })
})
module.exports=app;
