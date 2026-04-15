const Feedback = require("../models/feedback.models");
const Selection = require("../models/selection.models");
const messModel=require("..//models/mess.models")
const mongoose = require("mongoose");

async function giveFeedback(req, res) {
  try {
    const userId = req.user.id;
    const { messId, rating, comment } = req.body;

    const currentMonth = new Date().toISOString().slice(0, 7);

    const mess = await messModel.findById(messId);

if (!mess) {
  return res.status(404).json({
    message: "Invalid MessId"
  });
}

    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

  
    if (!comment || comment.length > 300) {
      return res.status(400).json({ message: "Comment must be <= 300 characters" });
    }

   
    const selection = await Selection.findOne({
      user: userId,
      mess: messId,
      month: currentMonth
    });

    if (!selection) {
      return res.status(403).json({
        message: "You can only review the mess you selected"
      });
    }

    
    const today = new Date();
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

    const currentDay = today.getDate();

    if (currentDay < (15) || currentDay > (lastDay - 2)) {
      return res.status(400).json({
        message: "Feedback allowed only between 20th of Month to 2 days before month end"
      });
    }

    const existing = await Feedback.findOne({
      user: userId,
      mess: messId,
      month: currentMonth
    });

    if (existing) {
      return res.status(400).json({
        message: "You have already reviewed this mess"
      });
    }


    const feedback = await Feedback.create({
      user: userId,
      mess: messId,
      rating,
      comment,
      month: currentMonth
    });

    res.status(201).json({
      message: "Feedback submitted successfully",
      feedback
    });

  } catch (error) {

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Duplicate feedback not allowed"
      });
    }

    res.status(500).json({
      error: error.message
    });
  }
}


async function deleteFeedback(req, res) {
  try {
   
    const decoded = req.user

    
    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete feedback"
      });
    }

    const { feedbackId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(feedbackId)) {
      return res.status(400).json({
        message: "Invalid Feedback ID"
      });
    }

    const feedback = await Feedback.findById(feedbackId);

    if (!feedback) {
      return res.status(404).json({
        message: "Feedback not found"
      });
    }

    await Feedback.findByIdAndDelete(feedbackId);

    return res.status(200).json({
      message: "Feedback deleted successfully"
    });

  } catch (err) {
    console.log("ERROR", err.message);

    return res.status(500).json({
      error: err.message
    });
  }
}

async function deleteOldFeedback(req, res) {
  try {
  
    const currentMonth = new Date().toISOString().slice(0, 7);

    const result = await Feedback.deleteMany({
      month: { $lt: currentMonth }
    });

    return res.status(200).json({
      message: "Old feedback deleted successfully",
      deletedCount: result.deletedCount
    });

  } catch (err) {
    console.log("ERROR", err.message);

    return res.status(500).json({
      error: err.message
    });
  }
}

async function getMyFeedback(req, res){
  try {
    const userId = req.user.id;

    const feedback = await Feedback.findOne({ user: userId });
    if(!feedback){
    return res.status(500).json({
      success: false,
      message: "You have not given any feedback"
    });
  }
  res.status(200).json({
      success: true,
      count: feedback.length,
      data: feedback
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch feedback"
    });
  }
}

async function updateFeedback(req, res){
  try {
    const userId = req.user.id;
    const { feedbackId } = req.params;
    const { rating, comment } = req.body;

    const feedback = await Feedback.findById(feedbackId);

    if (!feedback) {
      return res.status(404).json({
        message: "Feedback not found"
      });
    }

    if (feedback.user.toString() !== userId) {
      return res.status(403).json({
        message: "Unauthorized"
      });
    }

    const now = new Date();
    const lastDay = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0
    );

    const deadline = new Date(lastDay);
    deadline.setDate(lastDay.getDate() - 2);

    if (now > deadline) {
      return res.status(400).json({
        message: "Update deadline has passed"
      });
    }

    if (rating) feedback.rating = rating;
    if (comment) feedback.comment = comment;

    await feedback.save();

    res.status(200).json({
      success: true,
      message: "Feedback updated successfully",
      data: feedback
    });

  } catch (error) {
    res.status(500).json({
      message: "Error in updating Feedback, Kindly add valid rating and comments within 300 words"
    });
  }
}

async function getAllFeedbacks(req, res) {
  try {
    const { month, messId } = req.query;

    const filter = {};

    if (month) {
      filter.month = month;
    }

    if (messId) {
      filter.mess = messId;
    }

    const feedbacks = await Feedback.find(filter)
      .populate("user", "name email")
      .populate("mess", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: feedbacks.length,
      data: feedbacks
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch feedback"
    });
  }
}

async function getMessWiseFeedbacks(req, res) {
  try {
    const { month } = req.query;

    const filter = {};
    if (month) filter.month = month;

    const feedbacks = await Feedback.find(filter)
      .populate("user", "name email")
      .populate("mess", "name");

    const result = {};

    feedbacks.forEach((fb) => {
      const messId = fb.mess._id.toString();

      if (!result[messId]) {
        result[messId] = {
          messId,
          messName: fb.mess.name,
          feedbacks: [],
          totalFeedbacks: 0,
          totalRating: 0
        };
      }

      result[messId].feedbacks.push({
        userId: fb.user._id,
        userName: fb.user.name,
        rating: fb.rating,
        comment: fb.comment,
        month: fb.month
      });

      result[messId].totalFeedbacks += 1;
      result[messId].totalRating += fb.rating;
    });

    const finalData = Object.values(result).map((mess) => ({
      messId: mess.messId,
      messName: mess.messName,
      totalFeedbacks: mess.totalFeedbacks,
      avgRating: Number(
        (mess.totalRating / mess.totalFeedbacks).toFixed(2)
      ),
      feedbacks: mess.feedbacks
    }));

    return res.status(200).json({
      success: true,
      count: finalData.length,
      data: finalData
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch mess-wise feedback"
    });
  }
}
module.exports={giveFeedback,deleteFeedback, deleteOldFeedback, getMyFeedback,updateFeedback,getAllFeedbacks,getMessWiseFeedbacks}