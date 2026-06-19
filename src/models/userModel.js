import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    firstName:{
       type:String,
       required:true,
       minLength:3,
       maxLength:50 
    },
    lastName:{
        type:String,
        minLength:3,
        maxLength:50 
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        maxLength:50
    },
    password:{
        type:String,
        required:true,
        select:false
    },
    gender:{
        type:String,
        enum:["male","female"]
    },
    age:{
        type:Number,
        min:18
    },
    refreshToken:{
        type:String
    },
    role:{
        type:String,
        enum:["user","admin"],
        default:"user"
    }
},{timestamps:true})

export const User = mongoose.model("User",userSchema)