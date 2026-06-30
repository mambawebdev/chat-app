import mongoose from "mongoose";

// Connect to Database


export const connectDB = async () => {
    
    try {
        mongoose.connection.on("connected", () => {
            console.log("Database connected.")
        })
        await mongoose.connect(`${process.env.MONGO}/quick-chat`)
        
    } catch (error) {
        console.log(error)
    }
}