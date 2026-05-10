const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema({

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true
  },

  mess: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "mess",
    required: true
  },

  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },

  comment: {
    type: String,
    required: true,
    maxlength: 300
  },

  month: {
    type: String, 
    required: true
  },
  effectiveRating: { type: Number, required: true }, 

}, { timestamps: true });



feedbackSchema.index(
  { user: 1, mess: 1, month: 1 },
  { unique: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);