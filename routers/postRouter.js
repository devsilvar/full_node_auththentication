const express = require('express')
const router = express.Router()
const { protect } = require('../middlewares/protect')
const postModel = require('../models/postModel')
const postController = require('../controllers/postController')



 
router.get("/all-post" , protect ,  postController.getPost)
router.post("/create-post" , protect, postController.createPost)
router.get("/single-post/:id" , protect, postController.getSinglePost)
router.put("/update-post/:id" , protect, postController.updateSinglePost)
router.delete("delete-post/:id" , protect , postController.deleteSinglePost)

// router.get("/single-post/:id" , authController.signin)


// router.put("/update-post/:id" , protect,  authController.SendVerificationCode)
// router.delete("/delete-post/:id" , protect, authController.verifyVerificationCode)


module.exports = router