const  { signupSchema , signinSchema , acceptCodeSchema , confirmPasswordSchema , acceptFPcodeSchema } = require("../middlewares/validator")
const User = require("../models/UserModel")
const {doHash , doHashValidator ,  hmacProcess} = require("../utils/hashing")
const jwt = require('jsonwebtoken')
const transport = require('../middlewares/sendMail')


exports.signup = async (req, res)=>{
    const {email , password} =  req.body
    try{
       //checking if there is error in the emial or password 
      const {error , value} = signupSchema.validate({email, password})
      if(error){
        return res.status(401).json({
            message:error.details[0].message
        })
      }

      //if it passees we will ccheck if teh user exisist befor eor not
      const existingUser = await User.findOne({email:email})

      if(existingUser){
        return res.status(401).json({message:"user already exists"})
      }

      //now that the user doest exisit now first thing first

      //we will hash teh user password
      const hashPassword = await doHash(password , 12)


      //now save teh new user
      const newUser = await User.create({
        email:email , password:hashPassword
      })

      newUser.password = undefined

      res.status(200).json({message:"you have sucessfully created your account" , data:newUser})
    }catch(err){
       console.log(err)
    }
}


exports.signin = async(req, res)=>{
    const {email , password} = req.body;
    try{
     //checking if there is error in the email or password
      const {error , value} = signinSchema.validate({email, password})
      if(error){
        return res.status(401).json({
            message:error.details[0].message
        })
      }

      //now check if the user exisist
      const existingUser = await User.findOne({email:email}).select("+password")

      if(!existingUser){
        return res.status(401).json({
            message: "Users does not exisit"
        })
      }

      //check if the password is also the correct one 
      const checkPassword = await doHashValidator(password , existingUser.password)
      // console.log(existingUser.password)
      // console.log(checkPassword)


      if(!checkPassword){
        return res.status(401).json({
            message:"invalid credentials"
        })
      }

      //however if teh user passed all these we then create a token 
      const token = jwt.sign({
        userId:existingUser._id,
        email:existingUser.email,
        verified:existingUser.verified
      },process.env.JWT_SECRET , {expiresIn:'8h'})
        
      existingUser.password = undefined
      res.cookie('Authorization' , 'Bearer ' + token , {expires: new Date(Date.now() + 8 * 3600000) , httpOnly:true , secure:process.env.NODE_ENV=== "production"}).json({
        message:"scuessully Logged in",
        token,
        data: existingUser
      })
    }catch(err){
    console.log(err)
    }
}


exports.signout = async(req, res)=>{
  try{
   res.clearCookie("Authorization").status(200).json({
    message:"Logged out sucessfully"
   })
  }catch(err){
    res.status(500).json({message:"something went wrong" , error:err})
  }
}


exports.SendVerificationCode = async(req, res)=>{
  const {email} = req.body
  try{
    //before sending verification we want to be sure teh user exisits
    const existingUser = await User.findOne({email})

    if (!existingUser) {
      return res.status(401).json({
        message: "User does not exist",
      })
    }
    if(existingUser.verified === true){
    return res.status(400).json({
        message: "User Already Verified",
      })
     }

     ///if the user is not verified we have to generate a code we woudl be sending to teh user email that means we woudl create another route to verfy that code so teh statuse of verified can change to true
     const codeValue = Math.floor(100000 + Math.random() * 900000).toString();
     const infoMail = await transport.sendMail({
      from:process.env.NODEMAILER_EMAIL,
      to:existingUser.email,
      subject:"Verification Code",
      html: `<h1> ${codeValue} </h1>`
     })

     if(infoMail.accepted[0] === existingUser.email){
      //chekccing if teh code sending is sucessful so we can save the code to teh databse but it has to be hashed and we dont wnat to use bcrypt cause it would make it slow
    const hashedCode = hmacProcess(codeValue , process.env.HMAC_CODE_SECRET)

    existingUser.verificationCode = hashedCode
    existingUser.verificationCodeValidation = Date.now()
    await existingUser.save()

    return res.status(200).json({
      message: "Code has been sent to your Email if you entered the right email"
    })

     }else{
      res.status(400).json({
        error:"Code sending Failed"
      })
     }
  }catch(err){
 console.log(err)
  }
}


exports.verifyVerificationCode = async(req, res)=>{
  const {email , verificationCode} = req.body
  try{
     const {error , value} = acceptCodeSchema.validate({email, verificationCode})
      if(error){
        return res.status(401).json({
            message:error.details[0].message
        })
      }

     //convert the verifocation code to string
     const providedCode = verificationCode.toString()
     
     //check whther the email of that user actaullly exisist in our database
     const checkExistingUser = await User.findOne({email: email}).select("+verificationCode +verificationCodeValidation")

     //if user doest exist then tell them no user exisits
     if(!checkExistingUser){
        return res.status(401).json({
        message: "User does not exist",
      })
     }

     //check if the user has been verified before so he can proceeed
     if(checkExistingUser.verified === true){
       return res.status(400).json({
        message: "User Already Verified",
      })     
     }
     
     //check if the user verification code is wrong or validation is sayting false
     if(!checkExistingUser.verificationCode || !checkExistingUser.verificationCodeValidation){
       return res.status(400).json({
        message: "Something is wrong with your code",
      })
     }

     //check if the tiem limit form when teh code was sent to when he used it has expired
     if((Date.now() - checkExistingUser.verificationCodeValidation)  > 5 * 60 * 1000){
       return res.status(400).json({
        message: "Your verification Code has expired",
      })
     }

     const hashedCodeValue = hmacProcess(verificationCode , process.env.HMAC_CODE_SECRET)

     if(hashedCodeValue === checkExistingUser.verificationCode){
      checkExistingUser.verified = true
      checkExistingUser.verificationCode = undefined
      checkExistingUser.verificationCodeValidation = undefined
      await checkExistingUser.save()
       return res.status(200).json({
        message:"sucessfully Verified your account"
       })
     }
 return res.status(400).json({
        message: "Unexpected Error something went wrong",
      })

  }catch(err){
  console.log(err)
  }
}


exports.changePassword = async(req, res) =>{
  const {userId , verified} = req.user
  const {oldPassword , newPassword} = req.body

  try{

   //checking if there is error in the email or password
      const {error , value} = confirmPasswordSchema.validate({oldPassword, newPassword})
      if(error){
        return res.status(401).json({
            message:error.details[0].message
        })
      }
      
     //check this user is verified or not
    if(!verified){
        return res.status(401).json({
        status: "error",  
        message: "User is not verified",
      })
     }
     

     //check if the user exiist
    const existingUser = await User.findOne({_id:userId}).select("+password")
    if(!existingUser){
        return res.status(401).json({
        status: "error",  
        message: "User Does Not Exist",
      })
    }

    //check if the old password existi or not
      const checkPassword = await doHashValidator(oldPassword , existingUser.password)
      // console.log(existingUser.password)
      // console.log(checkPassword)

      if(!checkPassword){
        return res.status(401).json({
            message:"invalid credentials"
        })
      }
     
      //since the oldpassword is correct we will hash the new password
      const hashPassword = await doHash(newPassword , 12)

      //now store in teh database
      existingUser.password = hashPassword
      await existingUser.save()

  return res.status(200).json({
        status: "success",  
        message: "Password sucessfully changed",
      })

}catch(err){
    console.log(err)
  }
 }




 exports.sendForgotPasswordCode = async(req, res)=>{
  const {email} = req.body
  try{
    //before sending verification we want to be sure teh user exisits
    const existingUser = await User.findOne({email})

    if (!existingUser) {
      return res.status(401).json({
        message: "User does not exist",
      })
    }


     ///if the user is not verified we have to generate a code we woudl be sending to teh user email that means we woudl create another route to verfy that code so teh statuse of verified can change to true
     const codeValue = Math.floor(100000 + Math.random() * 900000).toString();
     const infoMail = await transport.sendMail({
      from:process.env.NODEMAILER_EMAIL,
      to:existingUser.email,
      subject:"Forgot Password Code",
      html: `<h1> ${codeValue} </h1>`
     })

     if(infoMail.accepted[0] === existingUser.email){
      //chekccing if teh code sending is sucessful so we can save the code to teh databse but it has to be hashed and we dont wnat to use bcrypt cause it would make it slow
    const hashedCode = hmacProcess(codeValue , process.env.HMAC_CODE_SECRET)

    existingUser.forgotPasswordCode = hashedCode
    existingUser.forgotPasswordCodeValidation = Date.now()
    await existingUser.save()

    return res.status(200).json({
      message: "Code For Forgot Password has been sent to your Email if you entered the right email"
    })
     }else{
      res.status(400).json({
        error:"Code sending Failed"
      })
     }
  }catch(err){
 console.log(err)
  }
}


exports.verifyForgotPasswordCode = async(req, res)=>{
  const {email , forgotPasswordCode ,  newPassword} = req.body
  try{
     const {error , value} = acceptFPcodeSchema.validate({email, forgotPasswordCode})
      if(error){
        return res.status(401).json({
            message:error.details[0].message
        })
      }
    
      //check if the old password existi or not

     //convert the verifocation code to string
     const providedCode = forgotPasswordCode.toString()

     
     //check whther the email of that user actaullly exisist in our database
     const checkExistingUser = await User.findOne({email: email}).select("+forgotPasswordCode +forgotPasswordValidation")


     //if user doest exist then tell them no user exisits
     if(!checkExistingUser){
        return res.status(401).json({
        message: "User does not exist",
      })
     }


     //check if the user forgot password code is wrong or validation is sayting false
     if(!checkExistingUser.forgotPasswordCode){
       return res.status(400).json({
        message: "Something is wrong with your code",
        data:checkExistingUser
      })
     }

     //check if the tiem limit form when teh code was sent to when he used it has expired
     if((Date.now() - checkExistingUser.forgotPasswordValidation)  > 5 * 60 * 1000){
       return res.status(400).json({
        message: "Your Forgot Password Code has expired",
      })
     }

     const hashedCodeValue = hmacProcess(forgotPasswordCode , process.env.HMAC_CODE_SECRET)

     if(hashedCodeValue === checkExistingUser.forgotPasswordCode){
              //since the oldpassword is correct we will hash the new password
      const hashPassword = await doHash(newPassword , 12)
      checkExistingUser.password = hashPassword
      checkExistingUser.forgotPasswordCode = undefined
      checkExistingUser.forgotPasswordValidation = undefined
      await checkExistingUser.save()
       return res.status(200).json({
        message:"sucessfully changed your accoount password"
       })
     }
 return res.status(400).json({
        message: "Unexpected Error something went wrong",
      })

  }catch(err){
  console.log(err)
  }
}
