import express from "express";
import {userAuth} from "../middlewares/userAuth.js"
import bcrypt from "bcrypt"
import {User} from "../models/userModel.js"
import {changePasswordSchema} from"../validations/userValidation.js"
import {validate} from "../middlewares/validate.js"

export const profileRoter = express.Router()


profileRoter.get("/profile/view",userAuth,async(req,res)=>{
    try {
        const user = req.user
        res.status(200).json({
            message:"your profile",
            data:user
        })
        
    } catch (error) {
         res.status(400).json({
            message:"error in getting your profile",
            error:error.message
    })

    }
})

profileRoter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    const allowedUpdates = ["firstName", "lastName", "age", "gender"];

    const isValidOperation = Object.keys(req.body).every((field) =>
      allowedUpdates.includes(field)
    );

    if (!isValidOperation) {
      throw new Error("Invalid Updates");
    }

    const user = req.user;

    Object.keys(req.body).forEach((field) => {
      user[field] = req.body[field];
    });

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      message: "Error in updating the data",
      error: error.message,
    });
  }
});

profileRoter.patch("/profile/password",userAuth,validate(changePasswordSchema),async(req,res)=>{
    try {
        
        const user = req.user
        const newUser = await User.findById(user._id).select("+password")
        if(!newUser){
            return res.status(404).json({
                message:"user not found"
            })
        }
        const {password} = newUser
        const isPasswordValid = await bcrypt.compare(req.body.oldPassword,password)
        if(!isPasswordValid){
            return res.status(401).json({
                message:"password is not matched"
            })
        }

        if(req.body.oldPassword===req.body.newPassword){
            return res.status(400).json({
                message:"can not have the same new and old password"
            })
        }
        const hashedPassword= await bcrypt.hash(req.body.newPassword,10)

        const updatedUser = await User.findByIdAndUpdate(user._id,{password:hashedPassword},{
            new:true
        })

        res.status(200).json({
            message:"password updated successfully",
            data:updatedUser
        })



    } catch (error) {
         res.status(400).json({
            message:"error in updating the data",
            error:error.message
    })
    
    }
})