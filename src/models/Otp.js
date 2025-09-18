import mongoose, { now } from "mongoose";

const userSchema= new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    otp:{
        type:String,
        required:true
    },
    createdAt:{
        type:Date,
        default:Date.now,
        expires:300

    }
})

const Otp= mongoose.model("Otp", userSchema);
export default Otp;