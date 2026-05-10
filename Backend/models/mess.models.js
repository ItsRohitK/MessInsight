const mongoose = require('mongoose')

const aspectSchema = new mongoose.Schema({
    aspect: { type: String, required: true },
    count: { type: Number, default: 0 }
}, { _id: false });

const messSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true,
    },
    totalSeats: {
        type: Number,
        required: true,
    },
    filledSeats: { type: Number, default: 0 },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
    totalReviews: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 }, // This tracks the AI-blended effective rating
    bayesianScore: { type: Number, default: 0 }, // The final rank score
    monthlySummary: { type: String, default: null },
    // NLP Aspect Tracking (Stores every single pro/con found)
    allPros: [aspectSchema],
    allCons: [aspectSchema]
}, {
    timestamps: true
})

const messModel = mongoose.model("mess", messSchema)
module.exports = messModel