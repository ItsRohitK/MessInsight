const jwt = require('jsonwebtoken')
const messModel = require("../models/mess.models")
const selectionModel = require("../models/selection.models")
const feedbackModel = require("../models/feedback.models")
const Registration=require("../models/registration.model")
const AllocationHistory=require("../models/allocationHistory.models")
require("dotenv").config()
const mongoose = require('mongoose')
const axios = require('axios')
const HF_TOKEN = process.env.HF_TOKEN;
const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

async function addMess(req, res) {

    try {
        const decoded = req.user
        if (decoded.role != 'admin') {
            return res.status(403).json({
                message: "You don't have access to add new Mess Details."
            })
        }
        const { name, description, totalSeats } = req.body
        const newMess = await messModel.create({
            name,
            description,
            totalSeats,
            createdBy: decoded.id
        })
        res.status(201).json({
            message: "Mess Added Successfully",
            mess: {
                Details: newMess
            }
        })
    } catch (err) {
        console.log(err)
        return res.status(401).json({
            message: "Can't create as Mess is already present."
        })
    }
}
async function deleteMess(req, res) {
    try {
        const decoded = req.user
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



async function getRankedMesses(req, res) {
    try {
        const today = new Date();
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        const currentDay = today.getDate();

        // 1. Time-Gate: Hide results until 2 days before month-end
        if (currentDay <= lastDay - 2) {
            return res.status(200).json({
                status: "VOTING",
                message: "Rankings are hidden! Keep submitting feedback. Results drop 2 days before the Month-end.",
                messes: []
            });
        }

        const messes = await messModel.find();

        for (let mess of messes) {
            // 2. Lazy Load: Only generate summary if it doesn't exist and there are reviews
            if (!mess.monthlySummary && mess.totalReviews > 0) {
                const topPros = (mess.allPros || [])
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 5)
                    .map(p => p.aspect);

                const topCons = (mess.allCons || [])
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 5)
                    .map(c => c.aspect);

                try {
                    // 3. Construct Prompt
                    const prompt = `You are summarizing student feedback about a college mess.

Write a short, balanced summary in 2-3 sentences.

Rules:
- Clearly mention both strengths and weaknesses
- Keep tone neutral and factual (no exaggeration or emotional words)
- Use simple, clear language
- Do NOT invent anything
- Do NOT make it sound too positive or too negative
- Avoid phrases like "pleasant atmosphere", "amazing", "excellent"

Data:
Pros: ${topPros.join(", ")}
Cons: ${topCons.join(", ")}
`;

                    const response = await groq.chat.completions.create({
                        model: "openai/gpt-oss-120b",
                        messages: [
                            {
                                role: "user",
                                content: prompt
                            }
                        ],
                        temperature: 0.7
                    });

                    const summary = response.choices?.[0]?.message?.content;

                    if (summary) {

    await messModel.findByIdAndUpdate(
        mess._id,
        {
            monthlySummary: summary.trim()
        }
    );
}

                } catch (err) {
                    console.error(
                        `AI Summary failed for ${mess.name}:`,
                        err.message
                    );
                }
            }
        }


        const rankedMesses = messes
            .sort((a, b) => b.bayesianScore - a.bayesianScore)
            .map(mess => {

                const topPros = (mess.allPros || [])
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 5)
                    .map(p => p.aspect);


                const topCons = (mess.allCons || [])
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 5)
                    .map(c => c.aspect);

                return {
                    id: mess._id,
                    name: mess.name,
                    rankScore: parseFloat(mess.bayesianScore.toFixed(2)) || 0,
                    averageRating: parseFloat((mess.averageRating || 0).toFixed(1)),
                    totalReviews: mess.totalReviews || 0,
                    summary: mess.monthlySummary || "Not enough feedback to generate a summary yet.",
                    topPros: topPros,
                    topCons: topCons
                };
            });

        res.status(200).json({ status: "RESULTS", messes: rankedMesses });

    } catch (error) {
        console.error("Ranked Messes Error:", error);
        res.status(500).json({ error: "Failed to fetch messes" });
    }
}

async function allocateAllMess(req,res){
   
 try {

      await allocateMessService("admin");

      return res.status(200).json({
         message: "Mess Allocated SuccessFully"
      });

   } catch(err){

      return res.status(400).json({
         message: err.message
      });
   }
}


async function allocateMessService(triggeredBy = "cron") {

   const currentDate = new Date();

   const month = currentDate.getMonth() + 1;
   const year = currentDate.getFullYear();

   // Check if already allocated
   const existingAllocation = await AllocationHistory.findOne({
      month,
      year
   });

   if(existingAllocation){
      throw new Error(
         "Mess already allocated for this month"
      );
   }

   const registrations = await Registration.find()
  .sort({ createdAt: 1 });
    const currentMonth = new Date().toISOString().slice(0, 7);
for (const reg of registrations) {
  for (const messId of reg.preferences) {

    const mess = await messModel.findById(messId);

    const existing = await selectionModel.findOne({ user: reg.user });
        if (existing) {
          break;
        }
        if(!mess)continue;

    if (mess.filledSeats < mess.totalSeats) {
      mess.filledSeats += 1;
      await mess.save();

      await selectionModel.create({
        user: reg.user,
        mess: messId,
        month:currentMonth
      });

      break;
    }
  }
}

   console.log("Allocating messes...");

   // Save allocation history
   await AllocationHistory.create({
      month,
      year,
      allocatedBy: triggeredBy
   });

   return true;
}

function isLateWindowOpen() {
  const now = new Date();
  const day = now.getDate(); // e.g., 1–5
  return day >= 1 && day <= 5;
}

async function getAvailableMesses(req, res) {
  try {
    if (!isLateWindowOpen()) {
      return res.status(400).json({ message: "Late window closed" });
    }

    const messes = await messModel.find({
      $expr: { $lt: ["$filledSeats", "$totalSeats"] }
    }).select("name totalSeats filledSeats");

    const data = messes.map(m => ({
      _id: m._id,
      name: m.name,
      seatsLeft: m.totalSeats - m.filledSeats
    }));

    return res.status(200).json({
      success: true,
      data
    });

  } catch (err) {
    return res.status(500).json({
      message: "Error fetching messes"
    });
  }
}

module.exports = { addMess, deleteMess, getMessWiseUsers, getRankedMesses , allocateAllMess, getAvailableMesses, allocateMessService}