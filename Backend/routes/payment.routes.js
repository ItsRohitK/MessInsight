const express=require('express')
const authMiddleware=require("../middleware/auth.middleware")
const paymentController=require('../controllers/payment.controller')
const router=express.Router()

router.post("/create-order",authMiddleware.authUser,paymentController.createLateFeeOrder)

router.post("/verify-and-allocate",authMiddleware.authUser,paymentController.verifyAndAllocate)
module.exports=router