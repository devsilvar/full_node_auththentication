const Joi = require('joi')

exports.signupSchema = Joi.object({
    email:Joi.string().min(6).max(60).required().email({
        tlds:{allow:['com' , 'net' , 'co']}
    }),
    password:Joi.string().required().pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
    ).message('Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.')
})


exports.signinSchema = Joi.object({
    email:Joi.string().min(6).max(60).required().email({
        tlds:{allow:['com' , 'net' , 'co']}
    }),
    password:Joi.string().required().pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
    ).message('Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.')
})


exports.acceptCodeSchema = Joi.object({
   email:Joi.string().min(6).max(60).required().email({
        tlds:{allow:['com' , 'net' , 'co']}
    }),
    verificationCode: Joi.number().required()
})


exports.confirmPasswordSchema = Joi.object({
    oldPassword:Joi.string().required().pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
    ),
    newPassword:Joi.string().required().pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
    ).message('Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.')
})


exports.acceptFPcodeSchema = Joi.object({
   email:Joi.string().min(6).max(60).required().email({
        tlds:{allow:['com' , 'net' , 'co']}
    }),
    forgotPasswordCode: Joi.number().required()
})



exports.createPostSchema = Joi.object({
    title:Joi.string().min(2).max(100).required(),
    description:Joi.string().min(10).max(200).required(),
    userId:Joi.string().required()
})
  