
const jwt = require('jsonwebtoken')
const messModel = require("../models/mess.models")
const selectionModel = require("../models/selection.models")
const feedbackModel = require("../models/feedback.models")
const Registration=require("../models/registration.model")
require("dotenv").config()
const mongoose = require('mongoose')
const axios = require('axios')


const Razorpay = require("razorpay");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

function getCurrentMonth() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

async function createLateFeeOrder(req, res) {
  try {
    const { messId } = req.body;
    const userId = req.user.id;

    // 1. Check already registered
    const existing = await selectionModel.findOne({ user: userId });
    if (existing) {
      return res.status(400).json({
        message: "Already registered"
      });
    }

    // 2. Check late window
    const day = new Date().getDate();
    if (day > 10) {
      return res.status(400).json({
        message: "Late registration closed"
      });
    }

    // 3. Create Razorpay order
    const order = await razorpay.orders.create({
      amount: process.env.LATE_FEE * 100, // paisa
      currency: "INR",
      receipt: `rcpt_${Date.now()}`
    });

    return res.status(200).json({
      success: true,
      order,
      messId
    });

  } catch (err) {
    console.log(err)
    return res.status(500).json({
      message: "Order creation failed"
    });
  }
}

const crypto = require("crypto");

async function verifyAndAllocate(req, res) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      messId
    } = req.body;

    const userId = req.user.id;

    // 🔐 1. Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        message: "Invalid payment"
      });
    }

    // 2. Check already allocated (double safety)
    const existing = await selectionModel.findOne({ user: userId });
    if (existing) {
      return res.status(400).json({
        message: "Already registered"
      });
    }

    // 🔥 3. Atomic seat allocation
    const mess = await messModel.findOneAndUpdate(
      {
        _id: messId,
        $expr: { $lt: ["$filledSeats", "$totalSeats"] }
      },
      {
        $inc: { filledSeats: 1 }
      },
      { new: true }
    );

    if (!mess) {
      return res.status(400).json({
        message: "No seats available (refund required)"
      });
    }

    // 4. Save selection
const currentMonth = getCurrentMonth();
    await selectionModel.create({
  user: userId,
  mess: messId,
  month: currentMonth, 
  isLate: true,
  lateFeePaid: true,
  paymentId: razorpay_payment_id
});

    return res.status(200).json({
      success: true,
      message: "Seat allocated successfully"
    });

  } catch (err) {
    return res.status(500).json({
      message: "Verification failed"
    });
  }
}

module.exports = { createLateFeeOrder,verifyAndAllocate}