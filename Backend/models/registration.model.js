const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema({

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true
  },

  preferences: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "mess",
      required: true
    }
  ],

  createdAt: {
    type: Date,
    default: Date.now
  }

});

module.exports = mongoose.model("Registration", registrationSchema);