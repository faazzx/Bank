import mongoose from "mongoose";
export const connectDB = async()=>{
    try {
        const conn = await mongoose.connect("mongodb+srv://faaz:faaz@cluster0.aqcvpt8.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0");
        console.log("Database Connected");
    } catch (error) {
        console.log("error in making db connection");
        process.exit(1);
    }
}