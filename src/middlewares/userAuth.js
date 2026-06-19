import { User } from "../models/userModel.js";
import jwt from "jsonwebtoken";

export const userAuth = async(req,res,next)=>{
  try {
     const cookies= req.cookies;
     const {accessToken} = cookies


     if(!accessToken){
        return res.status(401).json({
            message:"invalid token"
        })
     }

     const decoded=jwt.verify(accessToken,"Turab@123")
    

     const user = await User.findById(decoded.id)

      req.user = user;
     next()
  } catch (error) {
    res.status(400).json({
        message:"error in user authentication",
        error:error.message
    })
    
  }

}