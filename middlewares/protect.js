const jwt = require('jsonwebtoken')

exports.protect = async(req, res, next)=>{
  
    let token;
    if(req.header.client === "not-browser"){
        token = req.headers.authorization
    }else{
        token = req.cookies['Authorization']
    }

    if(!token){
        res.status(403).json({
            message:"UnAuthorized"
        })
    }

    try{
    const userToken = token.split(" ")[1]
    const verifyUserToken = jwt.verify(userToken , process.env.JWT_SECRET)
    if(verifyUserToken){
        req.user = verifyUserToken;
        next()
    }else{
        throw new Error('Error Authticating User Token')
      }
    }catch(err){
      console.log(err)
    }
}
