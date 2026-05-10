const Feedback = require("../models/feedback.models");
const Selection = require("../models/selection.models");
const messModel=require("..//models/mess.models")
const mongoose = require("mongoose");
const axios=require('axios')
const Sentiment = require('sentiment');
const winkNLP = require('wink-nlp');
const model = require('wink-eng-lite-web-model');

// Initialize NLP and Sentiment once outside the function for performance
const nlp = winkNLP(model);
const its = nlp.its;
const sentimentAnalyzer = new Sentiment();

const updateAspectCounts = (existingAspects, newAspects) => {
    newAspects.forEach(newAspect => {
        const cleanNewAspect = newAspect.toLowerCase().trim();
        const existingMatchIndex = existingAspects.findIndex(item => {
            const existingName = item.aspect.toLowerCase();
            return existingName === cleanNewAspect || 
                   cleanNewAspect.includes(existingName) || 
                   existingName.includes(cleanNewAspect);
        });

        if (existingMatchIndex > -1) {
            existingAspects[existingMatchIndex].count += 1;
            if (cleanNewAspect.length < existingAspects[existingMatchIndex].aspect.length) {
                existingAspects[existingMatchIndex].aspect = cleanNewAspect; 
            }
        } else {
            existingAspects.push({ aspect: cleanNewAspect, count: 1 });
        }
    });
};

async function giveFeedback(req, res) {
  try {
    const userId = req.user.id;
    const { messId, rating, comment } = req.body;
    let effectiveRating = Number(rating);
    const currentMonth = new Date().toISOString().slice(0, 7);
    const today = new Date();
    const currentDay = today.getDate();
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

    // 1. Basic Validations
    const mess = await messModel.findById(messId);
    if (!mess) return res.status(404).json({ message: "Invalid MessId" });

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    if (!comment || comment.length > 300) {
      return res.status(400).json({ message: "Comment must be <= 300 characters" });
    }

    // 2. Selection & Date Range Validations
    const selection = await Selection.findOne({
      user: userId,
      mess: messId,
      month: currentMonth
    });

    if (!selection) {
      return res.status(403).json({ message: "You can only review the mess you selected" });
    }

    // Logic: Feedback allowed only between 15th and 2 days before month end
    if (currentDay < 15 || currentDay > (lastDay - 2)) {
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
      return res.status(400).json({ message: "You have already reviewed this mess" });
    }

let nlpPros = [];
let nlpCons = [];

if (comment && comment.trim() !== "") {
    const doc = nlp.readDoc(comment);
    
    const sentences = doc.sentences().out(); 

    sentences.forEach((sentenceText) => {
        const sentDoc = nlp.readDoc(sentenceText);
        const sentimentOptions = {
  extras: {
    // --- HYGIENE & CLEANLINESS (High Impact) ---
        'unwashed': -3,
        'dirty': -3,
        'smell': -2,
        'stinking': -3,
        'cockroach': -4,
        'insect': -4,
        'hair': -3,
        'greasy': -2,
        'fly': -2,

        // --- FOOD QUALITY & TASTE ---
        'oily': -2,
        'watery': -2,
        'bland': -2,
        'tasteless': -3,
        'burnt': -2,
        'undercooked': -3,
        'raw': -3,
        'stale': -3,
        'salty': -2,
        'spicy': -1, // Neutral-Negative
        'cold': -2,

        // --- SERVICE & QUANTITY ---
        'limited': -2,
        'shortage': -3,
        'finished': -2,
        'waiting': -2,
        'slow': -2,
        'rude': -3,
        'arrogant': -3,
        'unprofessional': -2,

        // --- INFRASTRUCTURE ---
        'crowded': -2,
        'suffocating': -3,
        'noisy': -2,
        'broken': -2,
        'dim': -1,
        'hot': -1, // For ventilation issues
        
        // --- POSITIVE BOOSTERS (Optional but helpful) ---
        'unlimited': 3,
        'hygienic': 3,
        'polite': 2,
        'spacious': 2,
        'varied': 2,
        'refill': 2
  }
};


const sentResult = sentimentAnalyzer.analyze(sentenceText, sentimentOptions);


const aspects = sentDoc.tokens()
    .filter((t) => t.out(its.pos) === 'NOUN' || t.out(its.pos) === 'PROPN')
    .map((t) => t.out(its.lemma).toLowerCase())
    .filter(word => word.length > 2);


if (sentResult.score > 0) {
    nlpPros.push(...aspects);
} else if (sentResult.score < 0) {
    nlpCons.push(...aspects);
} else {
   
    if (rating >= 4) nlpPros.push(...aspects);
    else nlpCons.push(...aspects);
}
    });
    const totalAspects = nlpPros.length + nlpCons.length;
      if (totalAspects > 0) {
   
        const sentimentScore = ((nlpPros.length / totalAspects) * 4) + 1;

        effectiveRating = (rating * 0.7) + (sentimentScore * 0.3);
      }
}
  
    const feedback = await Feedback.create({
      user: userId,
      mess: messId,
      rating: rating,
      effectiveRating,
      comment,
      month: currentMonth
    });


    const newTotalReviews = mess.totalReviews + 1;
    const newAverageRating = ((mess.averageRating * mess.totalReviews) + effectiveRating) / newTotalReviews;

    const platformStats = await messModel.aggregate([
      { $group: { 
          _id: null, 
          totalStars: { $sum: { $multiply: ["$averageRating", "$totalReviews"] } }, 
          totalReviews: { $sum: "$totalReviews" } 
      }}
    ]);
    
    let globalAverage = platformStats.length > 0 && platformStats[0].totalReviews > 0 
      ? platformStats[0].totalStars / platformStats[0].totalReviews 
      : 3.5;

    
    const MIN_REVIEWS = 5; 
    const bayesianScore = ((newTotalReviews / (newTotalReviews + MIN_REVIEWS)) * newAverageRating) + 
                          ((MIN_REVIEWS / (newTotalReviews + MIN_REVIEWS)) * globalAverage);

  
    mess.totalReviews = newTotalReviews;
    mess.averageRating = newAverageRating;
    mess.bayesianScore = parseFloat(bayesianScore.toFixed(4));
    
    updateAspectCounts(mess.allPros, nlpPros);
    updateAspectCounts(mess.allCons, nlpCons);

    await mess.save();

    res.status(201).json({
      message: "Feedback submitted successfully",
      effectiveRating: effectiveRating.toFixed(2)
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Duplicate feedback not allowed" });
    }
    res.status(500).json({ error: error.message });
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

    const feedbackList = await Feedback.find({ user: userId })
      .populate("mess", "name")
      .sort({ createdAt: -1 });

    if (!feedbackList.length) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
        message: "You have not given any feedback yet",
      });
    }

    return res.status(200).json({
      success: true,
      count: feedbackList.length,
      data: feedbackList,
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