import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
    },
    
    password: {
        type: String,
        required: true,
    },

    role : {
        type: String,
        enum:["customer","rider"],
        default: "customer"
    },

    accountStatus : {
        type: String,
        enum: ["active",  "pending"],
        default: "active",
    },
    cartItems: {
        type: Object,
        default: {},
    }
}, {minimize: false}) // it is necessary to create user scheam or user with empty obj otherwuse without min:false it delete empty object if true it retain cartitem obj

const User = mongoose.model.user || mongoose.model('user', userSchema);//in case model already exist that why ||
 
export default User;