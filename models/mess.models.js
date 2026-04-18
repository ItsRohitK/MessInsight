const mongoose=require('mongoose')

const messSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        unique:true
    },
    description:{
        type:String,
        required:true,
    },
    createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user", 
    required: true
  }
})

const messModel=mongoose.model("mess",messSchema)
module.exports=messModel