const express= require('express')
const cookieParser=require('cookie-parser')
const app= express()
const adminRoutes=require('./routes/admin.routes')
const authRoutes=require('./routes/auth.routes')
const messRoutes=require('./routes/mess.routes')
const feedbackRoutes=require('./routes/feedback.routes')
app.get("/",(req,res)=>{
    res.status(200).json({
        message:"Hii You are Good"
    })
})
app.use(cookieParser())
app.use(express.json())
app.use("/api/auth",authRoutes)
app.use("/api/mess",messRoutes)
app.use("/api/feedback",feedbackRoutes)
app.use("/api/admin",adminRoutes)
module.exports=app