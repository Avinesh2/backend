import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    
    email: {
        type: String,
        required: true,
        unique:true,
    },
    password: {
        type: String,
        required: true, // <-- allow empty password for Google users
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    });

    const User=mongoose.model("User",userSchema);
    export default User;
