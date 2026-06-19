import express from "express";
import {signupSchema} from "../validations/userValidation.js"
import {loginSchema} from "../validations/userValidation.js"
import {validate} from "../middlewares/validate.js"
import bcrypt from "bcrypt"
import {User} from "../models/userModel.js"
import jwt from "jsonwebtoken";
import {userAuth} from "../middlewares/userAuth.js"

export const authRouter = express.Router()

authRouter.post("/signup",validate(signupSchema),async(req,res)=>{
    try {

        const {firstName,lastName,email,password} = req.body

        const hashedPassword = await bcrypt.hash(password,10)
        const Newuser = new User({firstName,
            lastName,
            email,
            password:hashedPassword})
        const user=await Newuser.save()

        const userObj = user.toObject()
        const {password:_password,
                createdAt,
                updatedAt,
                __v,
                ...safeUser
                        }= userObj
        
        res.status(201).json({
            message:"user created successfully",
            data:safeUser
        })
    } catch (error) {
        res.status(400).json({
            message:"error in signup",
            error:error.message
        })
    }
})


authRouter.post("/login",validate(loginSchema),async(req,res)=>{
    try {
        
        const {email,password}=req.body
        const user = await User.findOne({email:email}).select("+password")
        if(!user){
            return res.status(400).json({
                message:"user not found please first signup"
            })
        }

        const validUser = await bcrypt.compare(password,user.password)

        if(!validUser){
            return res.status(401).json({
                message:"invalid credentials"
            })
        }

        //    const token= jwt.sign({id:user._id},"Turab@123")
        //    res.cookie("token",token)
        
        const accessToken = jwt.sign({id:user._id},
            "Turab@123",
            {expiresIn:"15m"}
        )

        const refreshToken = jwt.sign({id:user._id},
            "Turab@123",
            {expiresIn:"7d"}
        )

        user.refreshToken=refreshToken

        await user.save()

        res.cookie("accessToken",accessToken,{
            httpOnly:true
        })
        res.cookie("refreshToken",refreshToken,
            {
                httpOnly:true
            }
        )

        res.status(200).json({
            message:"user login successful"
        })
    
    
    
    
    } catch (error) {
       res.status(400).json({
            message:"error in login",
            error:error.message
        }) 
    }
})

authRouter.post("/logout",userAuth,async(req,res)=>{
    try {
        const user = req.user
        user.refreshToken=null
        await user.save()


        res.clearCookie("accessToken",{
            httpOnly:true
        })
        res.clearCookie("refreshToken",{
            httpOnly:true
        })

        return res.status(200).json({
            message:"logout sucessfully"
        })
    } catch (error) {
       res.status(500).json({
        message:"error in logout the user",
        error:error.message
       }) 
    }
})




