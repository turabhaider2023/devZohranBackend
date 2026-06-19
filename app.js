import express from "express"
import {connectDB} from "./src/config/database.js"
import {userAuth} from "./src/middlewares/userAuth.js"
import cookieParser from "cookie-parser"
import { object } from "zod"
import { is } from "zod/v4/locales"
import {adminAuth} from "./src/middlewares/adminAuth.js"
import {sendOtpEmail} from "./src/utils/sentOtpEmail.js"
import {profileRoter} from "./src/routes/profile.js"
import {authRouter} from "./src/routes/auth.js"
import {requestRouter} from "./src/routes/request.js"
import {userRouter} from "./src/routes/user.js"

const app = express()
app.use(express.json())
app.use(cookieParser())

app.use("/",profileRoter)
app.use("/",authRouter)
app.use("/",requestRouter)
app.use("/",userRouter)



app.get("/Allusers",userAuth,adminAuth,async(req,res)=>{
    try {
        const AllUsers = await User.find({})

        if(AllUsers.length===0){
            return res.status(404).json({
                message:"no user is found"
            })
        }

        return res.status(200).json({
            message:"all users are here",
            data:AllUsers
        })
    } catch (error) {
         res.status(400).json({
            message:"error in login",
            error:error.message
        }) 
        
    }
})

app.post("/refresh-token",async(req,res)=>{
    try {
        const {refreshToken}=req.cookies

        if(!refreshToken){
            return res.status(401).json({
                message:"token not found"
            })
        }

        const decode =  jwt.verify(refreshToken,"Turab@123")

        const user = await User.findById(decode.id)

        if(!user){
            return res.status(404).json({
                message:"user not found"
            })
        }

        if(user.refreshToken!==refreshToken){
            return res.status(401).json({
                message:"token is not valid"
            })
        }

        const newAccessToken = jwt.sign(
            {id:user._id},
            "Turab@123",
            {expiresIn:"15m"}
        )

         const newRefreshToken = jwt.sign(
            {id:user._id},
            "Turab@123",
            {expiresIn:"7d"}
        )

        user.refreshToken=newRefreshToken

        await user.save()

        res.cookie("accessToken",newAccessToken,
            {httpOnly:true}
        )
        res.cookie("refreshToken",newRefreshToken,
            {httpOnly:true}
        )

        return res.status(200).json({
            message:"token refreshed successfully"
        })
        


    } catch (error) {
       
         res.status(400).json({
            message:"error in posting refresh token",
            error:error.message
    }) 
    }
})


app.patch("/users/:id/role",userAuth,adminAuth,async(req,res)=>{
    try {
        const user = await User.findById(req.params.id)
        if(!user){
            return res.status(404).json({
                message:"user not found"
            })
        }

        if(req.user._id.toString()===req.params.id){
            return res.status(400).json({
                message:"you can not change your own role"
            })
        }

        const allowedRoles = ["user", "admin"]
        if(!allowedRoles.includes(req.body.role)){
            return res.status(400).json({
                message:"invalid role"
            })
        }


        user.role=req.body.role
        await user.save()

        return res.status(200).json({
            message:"role updated sucessfully",
            data:{
                id:user._id,
                role:user.role
            }
        })
    } catch (error) {
        return res.status(500).json({
            message:"error in assigning the role"
        })
    }
})






const connectToServer = async()=>{
    await connectDB()
    app.listen(7777,()=>{
        console.log("the server is listening at port 7777")
    })

}

connectToServer()