const mongoose=require('mongoose')

const userSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    roll:{
        type:String,
        required:true,
        unique:true
    },
    email: {
  type: String,
  required: true,
  unique: true,
  lowercase: true,
  trim: true,      
  match: [
    /^\S+@\S+\.\S+$/,
    "Please use a valid email address"
  ]
},
    password:{
        type:String,
        required:true
    },
    role:{
        type:String,
        enum:['student','admin'],
        default:'student'
    },
    profileImage: {
   type: String,
   default: ""
}
})

const userModel=mongoose.model("user",userSchema)
module.exports=userModel