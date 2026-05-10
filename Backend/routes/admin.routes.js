const express=require('express')
const feedbackController=require('../controllers/feedback.controller')
const authController=require('../controllers/auth.controller')
const authMiddleware=require("../middleware/auth.middleware")
const adminMiddlware=require("../middleware/admin.middleware")
const messController=require("../controllers/mess.controller")
const selectionController=require("../controllers/selection.controller")
const router=express.Router()

router.get("/users",authMiddleware.authUser,adminMiddlware.adminCheck,authController.getAllUsers)

router.get("/feedbacks",authMiddleware.authUser,adminMiddlware.adminCheck,feedbackController.getAllFeedbacks)

router.get("/selections",authMiddleware.authUser,adminMiddlware.adminCheck,selectionController.getAllSelections)

router.get("/mess/:messId/users",authMiddleware.authUser,adminMiddlware.adminCheck,messController.getMessWiseUsers)

router.get("/messWiseFeedBacks",authMiddleware.authUser,adminMiddlware.adminCheck,feedbackController.getMessWiseFeedbacks)

router.get("/allocateAllMess",authMiddleware.authUser,adminMiddlware.adminCheck,messController.allocateAllMess)

module.exports=router