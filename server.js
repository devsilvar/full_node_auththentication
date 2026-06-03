const express = require('express')
const helmet  = require('helmet')
const cors = require("cors")
const mongoose = require('mongoose')
const cookieParser = require('cookie-parser')
const authRoutes = require("./routers/authRouter")
const postRoutes = require('./routers/postRouter')
const User = require('./models/UserModel')

const app = express()



app.use(cors())
app.use(helmet())
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended:true}))


mongoose.connect(process.env.MONGO_URI).then(()=>{
  console.log('Database Connected')
}).catch((err)=>{
  console.log(err + " error connecting to database")
})

app.use("/api/auth" , authRoutes)
app.use("/api/post" , postRoutes)
app.get("/"  , (res, req)=>{
    res.json({message:"hello"})
})


// async function migrate() {
//   await mongoose.connect(process.env.MONGO_URI);

//   await User.updateMany(
//     { verified: "true" },
//     { $set: { verified: true } }
//   );

//   await User.updateMany(
//     { verified: "false" },
//     { $set: { verified: false } }
//   );

//   console.log("Migration complete");
//   process.exit(0);
// }

// migrate();

app.listen(process.env.PORT , ()=>{
    console.log("your server is running on " + process.env.PORT)
})
