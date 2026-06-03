const express = require('express')
const router = express.Router()
const authController = require("../controllers/authController")
const { protect } = require("../middlewares/protect")

router.post("/signup" , authController.signup)
router.post("/signin" , authController.signin)
router.post("/signout" , protect, authController.signout)


router.patch("/send-verification-code" , protect,  authController.SendVerificationCode)
router.patch("/verify-verification-code" , protect, authController.verifyVerificationCode)
router.patch("/change-password" , protect, authController.changePassword)
router.patch("/send-forgot-password-code" , authController.sendForgotPasswordCode)
router.patch("/verify-forgot-password-code" , authController.verifyForgotPasswordCode)

module.exports = router