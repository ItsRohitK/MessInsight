const mongoose = require("mongoose");

const selectionSchema = new mongoose.Schema({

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

  month: {
    type: String, 
    required: true
  }

}, { timestamps: true });


selectionSchema.index({ user: 1, month: 1 }, { unique: true });


const selectionModel = mongoose.model("Selection", selectionSchema);
module.exports=selectionModel