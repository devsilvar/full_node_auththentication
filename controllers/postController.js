const postModel = require('../models/postModel')
const {createPostSchema} = require("../middlewares/validator")

exports.getPost = async(req, res)=>{
     const { page } = req.query
     const postPerPage = 10
  try{

    let pageNum = 0
    if(page <= 1){
      pageNum = 0
    }else{
      pageNum = page - 1
    }

    const allPost = await postModel.find().sort({createdAt: -1}).skip(pageNum * postPerPage).limit(postPerPage).populate({path:"userId" , select:"email"})


    res.status(200).json({
        message:"sucesfully fetched all post",
        data:allPost
    })
    if(allPost.length == 0 || !allPost){
       return res.status(400).json({
            message:"No Post Found"
        })
    }
  }catch(err){
    console.log(err)
  }
}


exports.createPost = async(req, res)=>{
    const { title, description } = req.body
    const {userId} = req.user
    try{
       const {error , value} = createPostSchema.validate({title, description , userId})
            if(error){
              return res.status(401).json({
                  message:error.details[0].message
              })
        }
        const newPost = await postModel.create({
          title, description, userId
        })

        if(!newPost){
          returen = res.status(400).json({
            error:"Error creating post"
          })
        }

        res.status(201).json({
            message:"post created successfully",
            data:newPost
        })

    }catch(err){
        console.log(err)
    }
}


//no need to be authticated to view this single post
exports.getSinglePost = async(req, res)=>{ 
 const {id} = req.params;
 
 try{
  const singleUserPost = await postModel.findById(id).populate({path:"userId" , select:"email"})

  if(!singleUserPost){
    return res.status(404).json({
      message:"Post not found"
    })
  }

  res.status(200).json({
    message:"Post fetched successfully",
    data:singleUserPost
  })

 }catch(err){
console.log(err)
 }
}

exports.updateSinglePost = async(req, res)=>{ 
   const {userId} = req.user
   const {id} = req.params
  const { title, description } = req.body

    try{
            const {error , value} = createPostSchema.validate({title, description , userId})
            if(error){
              return res.status(401).json({
                  message:error.details[0].message
              })
        }

        const singleUserPost = await postModel.findOneAndUpdate(
            { _id: id, userId: userId },
            {title, description},
            { returnDocument: 'after', runValidators: true }
        );

        if(!singleUserPost){
          return res.status(404).json({
            error: "Post not found or you are not authorized to update this post"
          })
        }

    res.status(200).json({
      message:"Post Updated successfully",
      data:singleUserPost
    })

   }catch(err){
    console.log(err)
   }
}


exports.deleteSinglePost = async (req, res)=>{
   const {userId} = req.user
   const {id} = req.params
   try{
    const deleteSinglePost =  await postModel.findOneAndDelete({_id:id , userId:userId})

      // If null, post doesn't exist OR belongs to a different user
        if (!deletedPost) {
            return res.status(404).json({
                message: "Post not found or you are not authorized to delete this post"
            })
        }

        res.status(200).json({
            message: "Post deleted successfully",
            data: deletedPost  // returns the deleted doc — useful for undo/logging
        })

   }catch(err){
 console.log(err)
        res.status(500).json({ message: "Internal server error" })
   }
}