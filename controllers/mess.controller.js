const jwt = require('jsonwebtoken')
const messModel = require("../models/mess.models")
const selectionModel=require("../models/selection.models")
const feedbackModel=require("../models/feedback.models")
require("dotenv").config()
const mongoose=require('mongoose')

async function addMess(req,res){

    try{
        const decoded=req.user
        if(decoded.role!='admin'){
            return res.status(403).json({
            message:"You don't have access to add new Mess Details."
        })
        }
        const {name,description}=req.body
        const newMess=await messModel.create({
            name,
            description,
            createdBy:decoded.id
        })
        res.status(201).json({
            message:"Mess Added Successfully",
            mess:{
                Details:newMess
            }
        })
    }catch(err){
        console.log(err)
        return res.status(401).json({
            message:"Can't create as Mess is already present."
        })
    }
}
async function deleteMess(req, res) {
  try {
    const decoded=req.user
    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete mess"
      });
    }

    const { messId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(messId)) {
      return res.status(400).json({ message: "Invalid Mess ID" });
    }

    const mess = await messModel.findById(messId);

    if (!mess) {
      return res.status(404).json({ message: "Mess not found" });
    }
    await selectionModel.deleteMany({ mess: messId })
  await feedbackModel.deleteMany({ mess: messId })
  await messModel.findByIdAndDelete(messId)
  return res.status(200).json({
      message: "Mess deleted successfully"
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: err.message });
  }
  
}

async function getMessWiseUsers(req, res) {
  try {
    const { messId } = req.params;
    const { month } = req.query;

    const filter = { mess: messId };

    if (month) {
      filter.month = month;
    }

    const selections = await selectionModel.find(filter)
      .populate("user", "name email")
      .populate("mess", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: selections.length,
      data: selections
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch mess users"
    });
  }
}
module.exports={addMess,deleteMess,getMessWiseUsers}