 const mongoose = require('mongoose')


const userSchema = mongoose.Schema({
    email:{
        type:String,
        unique:true,
        required:[true , "email must be provided"],
        minLength:[5 , "email cannot be less than 5 characters"],
        lowercase: true,
        trim:true
    },
    password:{
        type:String,
        required: [true , "password must be provided"],
        trim :true ,
        select:false,
    }, 
    
    verified:{
        type:Boolean,
        default:false
    },
   verificationCode:{
     type:String,
     select:false
   },
    verificationCodeValidation:{
     type:Number,
     select:false
   },
     forgotPasswordCode:{
     type:String,
     select:false
   },
    forgotPasswordCodeValidation:{
     type:Number,
     select:false
   },
},{
    timestamps:true
})


module.exports = mongoose.model('User' , userSchema)