const express=require('express')
const selectionController=require('../controllers/selection.controller')
const messController=require('../controllers/mess.controller')
const authMiddleware=require("../middleware/auth.middleware")
const adminMiddlware=require("../middleware/admin.middleware")
const router=express.Router()

router.post("/addmess",authMiddleware.authUser,adminMiddlware.adminCheck,messController.addMess)
router.delete("/deletemess/:messId",authMiddleware.authUser,adminMiddlware.adminCheck,messController.deleteMess)
router.post("/registerMess",authMiddleware.authUser,selectionController.registerForMess)

router.get("/current",authMiddleware.authUser,selectionController.currentMess)
router.get("/all",authMiddleware.authUser,selectionController.allMess)

router.get("/getRankedMess",authMiddleware.authUser,messController.getRankedMesses)

router.get("/mess-available",authMiddleware.authUser,messController.getAvailableMesses)

module.exports=router