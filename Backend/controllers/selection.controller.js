const Selection = require("../models/selection.models");
const messModel=require("../models/mess.models")
const regModel=require("../models/registration.model")
async function registerForMess(req, res) {
  try {
    const userId = req.user.id;
    const { preferences } = req.body;
    // console.log(preferences);
    // Current date
    const currentDate = new Date();

    // Get last date of current month
    const lastDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0
    ).getDate();

    const today = currentDate.getDate();

    // Allow only last 2 days of month
    if (today !== lastDay && today !== lastDay - 1) {
      return res.status(400).json({
        message:
          "Preferences are allowed only 2 days before month end"
      });
    }

    const existing = await regModel.findOne({ user: userId });

    if (existing) {
      return res.status(400).json({
        message: "Already registered"
      });
    }

    const registration = await regModel.create({
      user: userId,
      preferences
    });

    return res.status(201).json({
      message: "Preferences saved",
      preferences: registration
    });

  } catch (err) {
    return res.status(500).json({
      message: "Error"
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