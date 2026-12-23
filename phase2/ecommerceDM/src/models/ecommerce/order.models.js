import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"
    },
    quantity: {
        type: Number,
        required: true
    }
})

const OrderSchema = new mongoose.Schema({
    orderPrice: {
        type: Number,
        require: true,
    },
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    orderItems: {
        type: [itemSchema]
    },
    address: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["PENDING", "SHIPPED", "DELIVERED", "RETURNED", "CANCELLED"],
        default: "PENDING"
    }
}, {timestamps:true})

export const Order = mongoose.model("Order", OrderSchema)
