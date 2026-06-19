import express from "express"
import { userAuth } from "../middlewares/userAuth.js"
import {ConnectionRequest} from "../models/connectionRequest.js"
import { object } from "zod"
import { User } from "../models/userModel.js"
import mongoose from "mongoose"

export const requestRouter = express.Router()

requestRouter.post("/request/send/:status/:toUserId",userAuth,async(req,res)=>{
    try {
        const fromUserId = req.user._id
        const toUserId = req.params.toUserId;
        const status = req.params.status

        if(!mongoose.Types.ObjectId.isValid(toUserId)){
            return res.status(400).json({
                message:"invalid user id"
            })
        }

        const toUser = await User.findById(toUserId)

        if(!toUser){
            return res.status(400).json({
                message:"user not exist in the database"
            })
        }

        const allowedStatus = ["ignored","interested"]

        const validStatus=allowedStatus.includes(status)

        if(!validStatus){
            return res.status(400).json({
                message:"invalid status type"
            })
        }

        if(fromUserId.toString()===toUserId){
            return res.status(400).json({
                message:"you can not send request to yourself"
            })
        }

        const existingRequest = await ConnectionRequest.findOne({
            $or:[
                {
                    fromUserId
                    ,toUserId
                },
                {
                    fromUserId:toUserId
                    ,toUserId:fromUserId
                }
            ]
        })

        if(existingRequest){
            return res.status(400).json({
                message:"request already send"
            })
        }

        const connectionRequest = new ConnectionRequest({
            fromUserId,
            toUserId,
            status
        })

        const data =await connectionRequest.save()

        res.status(201).json({
            message:req.user.firstName+" is "+status+"  in "+toUser.firstName,
            data:data
        })
    } catch (error) {
        res.status(400).json({
            message:"error in request",
            error:error.message
        })
    }
})

requestRouter.post(
    "/request/review/:status/:requestId"
        ,userAuth
        ,async(req,res)=>{
            try {
                const loggedInUser = req.user;
                const status = req.params.status
                const requestId = req.params.requestId

                const allowedStatus = ["accepted" ,"rejected"]

               const validAllowedStatus =allowedStatus.includes(status)

                if(!validAllowedStatus){
                    return res.status(400).json({
                        message:"invalid status type"
                    })
                }

                const connectionRequest = await ConnectionRequest.findOne({
                    _id:requestId,
                    toUserId:loggedInUser._id,
                    status:"interested",

                })

                if(!connectionRequest){
                    return res.status(404).json({
                        message:"connection request not found"
                    })
                }

                connectionRequest.status = status

                const data = await connectionRequest.save()

                res.status(200).json({
                    message:"connection request"+status,
                    data
                })
                        
                            








            } catch (error) {
                res.status(400).json({
                message:"error in request",
                error:error.message
                }) 
            }
                    })