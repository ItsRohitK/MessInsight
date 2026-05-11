const express= require('express')
const cookieParser=require('cookie-parser')
const cors = require('cors')
const app= express()
const adminRoutes=require('./routes/admin.routes')
const authRoutes=require('./routes/auth.routes')
const messRoutes=require('./routes/mess.routes')
const feedbackRoutes=require('./routes/feedback.routes')
const paymentRoutes=require('./routes/payment.routes')
const {allocateMessService} = require('./controllers/mess.controller')
require("dotenv").config()

const cron = require('node-cron');
const messModel = require('./models/mess.models');
const feedbackModel = require('./models/feedback.models');
const selectionModel = require('./models/selection.models'); 


cron.schedule('0 0 1 * *', async () => {
    console.log("Initiating Monthly Reset...");

    try {
        await allocateMessService("cron");

        console.log("Monthly allocation completed");


        await messModel.updateMany({}, {
            $set: {
                filledSeats:0,
                totalReviews: 0,
                averageRating: 0,
                bayesianScore: 0,
                allPros: [],
                allCons: [],
                monthlySummary: null // Clears the summary so a new one generates at month's end
            }
        });

        console.log("Monthly Reset Complete. Selections wiped. Ready for the new voting phase!");
    } catch (error) {
        console.error("Monthly Reset Failed:", error);
    }
});


const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
app.use(
  cors({
    origin: frontendOrigin,
    credentials: true,
  })
)
app.use(cookieParser())
app.use(express.json())
app.use("/api/auth",authRoutes)
app.use("/api/mess",messRoutes)
app.use("/api/feedback",feedbackRoutes)
app.use("/api/admin",adminRoutes)
app.use("/api/payment",paymentRoutes)
module.exports=app