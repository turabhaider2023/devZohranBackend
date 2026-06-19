import express from "express";
import { userAuth } from "../middlewares/userAuth.js";
import {ConnectionRequest} from "../models/connectionRequest.js"
import { set } from "mongoose";
import {User} from "../models/userModel.js"


export const userRouter = express.Router()

// get all the pending connection request for my loggedInUser

userRouter.get("/user/requests/received",userAuth,async(req,res)=>{
    try {
       const loggedInUser = req.user

       const connectionRequests = await ConnectionRequest.find({
        toUserId:loggedInUser._id,
        status:"interested"
       }
       ).populate("fromUserId","firstName lastName")

       if(connectionRequests.length===0){
        return res.status(404).json({
            message:"there is no pending request"
        })
       }

       res.status(200).json({
            message:"requests fetched successfully",
            data:connectionRequests
       })

        




    } catch (error) {
        res.status(400).json({
            message:"error in getting the connection requests",
            error:error.message
        })
    }
})

userRouter.get("/user/connections",userAuth,async(req,res)=>{
    try {
        const loggedInUser = req.user;
        const myConnections = await ConnectionRequest.find({
            $or:[
                {toUserId:loggedInUser._id,status:"accepted"},
                {fromUserId:loggedInUser._id,status:"accepted"}
            ]            


                       }).populate("fromUserId","firstName")

            const data = myConnections.map(row=>row.fromUserId)

            if(myConnections.length===0){
                return res.status(404).json({
                    message:"you have no connections"
                })
            }

            res.status(200).json({
                message:"your connections fetched successfully",
                data:data
            })
    } catch (error) {
        res.status(400).json({
            message:"error in finding the connection",
            error:error.message
        })
    }
})

userRouter.get("/feed",userAuth,async(req,res)=>{
    try {
       
        const loggedInUser = req.user
        const page = parseInt(req.query.page)|| 1;

        let limit = parseInt(req.query.limit) || 10;

        limit = limit>50?50:limit

        const skip = (page-1)*limit;

        
        // all will find all connection request that either i have sent or i have received

        const connectionRequests = await ConnectionRequest.find({
            $or:[
                {fromUserId:loggedInUser._id},
                {toUserId:loggedInUser._id}
            ]
        })
        .select("fromUserId toUserId")


        const hideUsersFromFeed = new Set();

        connectionRequests.forEach((req)=>{
            hideUsersFromFeed.add(req.fromUserId.toString())
            hideUsersFromFeed.add(req.toUserId.toString())
        })

        const users = await User.find({
            $and:[
                {_id:{$nin:Array.from(hideUsersFromFeed)}},
                {_id:{$ne:loggedInUser._id}}
        ]}).select("firstName lastName").skip(skip).limit(limit);

        if(users.length===0){
            return res.status(400).json({
                message:"there is no one in the feed"
            })
        }

        res.status(200).json({
            message:"feed fetched successfully",
            data:users
        })



    } catch (error) {
        res.status(400).json({
            message:"error in the feed",
            error:error.message
        })
    }
})

