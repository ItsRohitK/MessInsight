const mongoose = require("mongoose");

const allocationHistorySchema = new mongoose.Schema({
   month: Number,
   year: Number,
   allocatedAt: {
      type: Date,
      default: Date.now
   },
   allocatedBy: {
      type: String,
      enum: ["admin", "cron"]
   }
});

module.exports = mongoose.model(
   "AllocationHistory",
   allocationHistorySchema
);