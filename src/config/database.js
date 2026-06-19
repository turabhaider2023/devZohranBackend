import mongoose from "mongoose";

export const connectDB = async()=>{
    try {
        await mongoose.connect("mongodb://localhost:27017/zohran")
        console.log("successfully connected to the database")
    } catch (error) {
        console.log("error in database connection")
        process.exit(1)
        
    }
}