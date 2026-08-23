import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },

    description: {
        type: Array,
        required: true
    },

    price: {
        type : Number,
        required: true,
    },

    offerPrice: {
        type: Number,
        required: true,
    },

    image: {
        type : Array,
        required: true,
    },

    category: {
        type: String,
        required: true,
    },

    inStock : {
        type: Boolean,
        required: true,
    }
},{timestamps: true})// when new product added into arr we know the time

const Product = mongoose.model.product|| mongoose.model("product", productSchema);

export default Product;