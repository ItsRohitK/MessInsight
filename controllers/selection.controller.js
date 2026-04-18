const Selection = require("../models/selection.models");
const messModel=require("../models/mess.models")
async function registerForMess(req, res) {
  try {
    const userId = req.user.id; 
    const { messId } = req.body;

    const mess = await messModel.findById(messId);

if (!mess) {
  return res.status(404).json({
    message: "Mess not found"
  });
}

    const currentMonth = new Date().toISOString().slice(0, 7);

    
    const existing = await Selection.findOne({
      user: userId,
      month: currentMonth
    });

    if (existing) {
      return res.status(400).json({
        message: "You have already selected a mess for this month",
        selectedMess: existing.mess
      });
    }

    
    const selection = await Selection.create({
      user: userId,
      mess: messId,
      month: currentMonth
    });

    res.status(201).json({
      message: "Mess registered successfully",
      selection
    });

  } catch (error) {

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Already registered for this month"
      });
    }

    res.status(500).json({
      error: error.message
    });
  }
}

async function currentMess(req,res){
  const userId=req.user.id
  const currentMonth = new Date().toISOString().slice(0, 7);

    
    const existing = await Selection.findOne({
  user: userId,
  month: currentMonth
});

if (!existing) {
  return res.status(400).json({
    message: "You have not selected any mess for this month"
  });
}

const mess = await messModel.findById(existing.mess);

res.status(200).json({
  mess: mess.name,
  messId:existing.mess,
  month: existing.month
});
}

async function allMess(req, res){
  try {
    const messes = await messModel.find().select("name description");

    res.status(200).json({
      success: true,
      count: messes.length,
      data: messes
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch messes"
    });
  }
}

async function getAllSelections(req, res) {
  try {
    const { month, messId } = req.query;

    const filter = {};

    if (month) {
      filter.month = month;
    }

    if (messId) {
      filter.mess = messId;
    }

    const selections = await Selection.find(filter)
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
      message: "Failed to fetch selections"
    });
  }
}

module.exports={registerForMess,currentMess,allMess,getAllSelections}