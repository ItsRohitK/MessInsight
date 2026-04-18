const express=require('express')
const feedbackController=require('../controllers/feedback.controller')
const authMiddleware=require("../middleware/auth.middleware")
const adminMiddlware=require("../middleware/admin.middleware")
const router=express.Router()

router.post("/add",authMiddleware.authUser,feedbackController.giveFeedback)

router.post("/update/:feedbackId",authMiddleware.authUser,feedbackController.updateFeedback)

router.delete("/delete-one/:feedbackId",authMiddleware.authUser,adminMiddlware.adminCheck,feedbackController.deleteFeedback)

router.delete("/delete-old",authMiddleware.authUser,adminMiddlware.adminCheck,feedbackController.deleteOldFeedback)

router.get("/my",authMiddleware.authUser,feedbackController.getMyFeedback)

module.exports=router