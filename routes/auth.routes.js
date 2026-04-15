const express=require('express')
const authController=require('../controllers/auth.controller')
const authMiddleware=require('../middleware/auth.middleware')
const router=express.Router()

router.post("/register",authController.registerUser)
router.post("/login",authController.loginUser)
router.post("/logout",authMiddleware.authUser,authController.logout)
router.get("/details",authMiddleware.authUser,authController.getMyDetails)
router.post("/changePassword",authMiddleware.authUser,authController.changePassword)
module.exports=router