import Order from "../models/Order.js";
import Product from "../models/Product.js";
import stripe, { Stripe } from 'stripe'
import User from '../models/User.js';

//place order cod : /api/order/cod
export const placeOrderCOD = async(req, res) => {
   try {
     const {userId} = req;
    const {items, address} = req.body;

    console.log("Items:", items);
console.log("Address:", address);
console.log("UserId:", userId);


    if(!address || items.length == 0) {
        return res.json({success: false, message: "Invali data"});
    }

    //cal amount using items
    // let amount = await items.reduce(async(acc, item) => {
    //     const product = await Product.findById(item.product);
    //     return (await acc) + product.offerPrice * item.quantity;
    // }, 0);

     let amount = 0;
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.json({ success: false, message: `Product not found: ${item.product}` });
      }
      amount += product.offerPrice * item.quantity;
    }

    // add tax charge 2%
    amount += Math.floor(amount * 0.02);

    await Order.create({
        userId,
        items,
        amount, 
        address,
        paymentType: "COD",
        trackingHistory:[
            {
            status:"Order Placed"
        }
        ]
    })

    return res.json({success:true, message: "Order placed successfully"});
   } catch (error) {
    console.log(error.message);
        res.json({success:false, message:error.message});
   }
}

//get order by userid : /api/order/user
export const getUserOrders = async (req, res) => {
   try {
     const {userId} = req;
    const orders = await Order.find({
        userId,
        $or: [{paymentType:"COD"}, {isPaid: true}],
    }).populate("items.product address assignedRider").sort({createdAt:-1}); // we get items and address and assignedRider details from their respective collections using populate instead of theri id only and sort by latest order first

    res.json({success:true, orders});
   } catch (error) {
    console.log(error.message);
        res.json({success:false, message:error.message});
   }
}


//get all orders (for seller/admin) : /api/order/seller
export const getAllOrders = async (req, res) => {
   try {
    const orders = await Order.find({
        $or: [{paymentType:"COD"}, {isPaid: true}],
    }).populate("items.product address assignedRider").sort({createdAt:-1});

    res.json({success:true, orders});
   } catch (error) {
    console.log(error.message);
        res.json({success:false, message:error.message});
   }
}

// assign rider : /api/order/assign-rider
export const assignRider = async(req,res) => {
    try {
        const {orderId, riderId} = req.body;

        if(!orderId || !riderId) {
            return res.json({success:false, message:"Order id and Rider id required"});
        }

        const rider = await User.findById(riderId);

        if(!rider) {
            return res.json({success:false, message:"Rider Not found"});
        }

        if(rider.role != "rider") {
             return res.json({
                success: false,
                message: "Selected user is not a rider"
            });
        }

        if(rider.accountStatus !== "active") {
             return res.json({
                success: false,
                message: "Rider is not approved yet"
            });
        }

        await Order.findByIdAndUpdate(orderId, {assignedRider:riderId,status:"Assigned",$push:{trackingHistory:{status:"Assigned"}}})//// append new status without removing previous tracking history otherwuse it replace prev arr $push: { // preserve complete delivery timeline
        // Why did you use $push?
        // Answer:
        // trackingHistory is an array that stores the complete delivery lifecycle. Using MongoDB's $push operator appends a new status entry without overwriting existing tracking records.
        return res.json({
            success: true,
            message: "Rider assigned successfully"
        });
    } catch (error) {
         console.log(error.message);

        return res.json({
            success: false,
            message: error.message
        });
    }
}

// // get rider orders : /api/order/rider
export const getRidersOrders = async (req,res) => {
    try {
        const {userId} = req;

        const orders =await Order.find({
            assignedRider: userId//Rider sees only assigned orders not other riders order
        }).populate("items.product address").sort({createdAt:-1});

         return res.json({
            success: true,
            orders
        });
    } catch (error) {
         console.log(error.message);

        return res.json({
            success: false,
            message: error.message
        });
    } /*  i get that onlt rider see their orders but explain flow order created then when seller assgin rider then that ridet assigm right only then in order riderId is added ok then id is in order then we are searching order not based on orderid but riderid right*/
}

// update order status : /api/order/update-status
export const updateOrderStatus = async(req,res) => {
    try {
        const {userId} = req;

        const {orderId,status} = req.body; //comes from the frontend request body.

        const allowedStatuses = [
    "Picked Up",
    "Out For Delivery",
    "Delivered"
];

if(!allowedStatuses.includes(status)) {
    return res.json({
        success: false,
        message: "Invalid status"
    });
}
        if(!orderId || !status) {
             return res.json({
                success: false,
                message: "Order Id and Status are required"
            });
        }

        const order =await Order.findById(orderId);

        if(!order) {
            return res.json({
                success: false,
                message: "Order not found"
            });
        }

        // only assigned rider can update delivery status
        if(order.assignedRider?.toString() !== userId) { /*assignedRider: ObjectId("123")

and JWT middleware gives:

JavaScript
userId = "123"

Notice:

JavaScript
ObjectId("123")

is NOT the same datatype as: */
             return res.json({
                success: false,
                message: "You are not assigned to this order"
            });
        }

        await Order.findByIdAndUpdate(orderId,{status,$push:{
            trackingHistory:{status}
        }});//why two status Why store status in both order.status and trackingHistory?

// Answer:

// status stores the latest delivery state for fast access and filtering. trackingHistory stores all previous transitions so customers can view the complete order journey without losing historical information.

        return res.json({
            success: true,
            message: "Order status updated successfully"
        });
    } catch (error) {
        console.log(error.message);

        return res.json({
            success: false,
            message: error.message
        });
    }
}

// place order stripe : /api/order/stripe
export const placeOrderStripe = async(req, res) => {
   try {
     const {userId} = req;
    const {items, address} = req.body;
    const {origin} = req.headers // it is for knowing from where req was created from req.headers

    console.log("Items:", items);
console.log("Address:", address);
console.log("UserId:", userId);


    if(!address || items.length == 0) {
        return res.json({success: false, message: "Invali data"});
    }

    let productData = [];
    //cal amount using items
    // let amount = await items.reduce(async(acc, item) => {
    //     const product = await Product.findById(item.product);
    //     return (await acc) + product.offerPrice * item.quantity;
    // }, 0);

     let amount = 0;
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.json({ success: false, message: `Product not found: ${item.product}` });
      }

      productData.push({
        name : product.name,
        price: product.offerPrice,
        quantity: item.quantity,
      })
      amount += product.offerPrice * item.quantity;
    }

    // add tax charge 2%
    amount += Math.floor(amount * 0.02);

    const order = await Order.create({
        userId,
        items,
        amount, 
        address,
        paymentType: "Online",
         trackingHistory: [
        {
            status: "Order Placed"
        }]
    })

    // stipe instance 
    //stripe gatewat initialize
    // using secret key create instance
    const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);

    // create line items for stripe
    const line_items = productData.map((item) => {
        return {
            price_data: {
                currency: "usd",
                product_data:{
                    name:item.name,
                },
                unit_amount: Math.floor(item.price + item.price *0.02) *100,
            },
            quantity: item.quantity,
        }
    });

    // using line items create session and add payment
    const session = await stripeInstance.checkout.sessions.create({
        line_items,
        mode:"payment",
        success_url: `${origin}/loader?next=my-orders`, // this is frontend url,
        cancel_url: `${origin}/cart`,
        metadata:{
            orderId: order._id.toString(),
            userId,
        }
    })

    return res.json({success:true, url: session.url}); // we get url from session either success or cancel
   } catch (error) {
    console.log(error.message);
        res.json({success:false, message:error.message});
   }
}

// now payment made but it is not verify right in database ispaid status is false also so we need webhooks of stripe ok

// stripe webhooks to verify payments Action : /stripe
export const stripeWebhooks = async(req, res) => {
    //stripe gatewat initialize
    // using secret key create instance
    const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);

    const signature = req.headers["stripe-signature"];

    let event;

    try {
        event = stripeInstance.webhooks.constructEvent(
            req.body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET,
        );
    } catch (error) {
        res.status(400).send(`WebHook Error: ${error.message}`);
    }

    // handle the event
    switch (event.type) {
        case "payment_intent.succeeded": {
            const paymentIntent = event.data.object;
            const paymentIntentId = paymentIntent.id;

            // getting session metadata
            const session = await stripeInstance.checkout.sessions.list({
                payment_intent: paymentIntentId,
            });

            const {orderId, userId} = session.data[0].metadata;
            // mark payment as paid
            await Order.findByIdAndUpdate(orderId, {isPaid:true});
            // clear user cart Items
            await User.findByIdAndUpdate(userId, {cartItems:{}});

            break;
        }
        case "payment_intent.payment_failed":{
            const paymentIntent = event.data.object;
            const paymentIntentId = paymentIntent.id;

            // getting session metadata
            const session = await stripeInstance.checkout.sessions.list({
                payment_intent: paymentIntentId,
            });

            const {orderId, userId} = session.data[0].metadata;

            await Order.findByIdAndUpdate(orderId);
            break;
        }
    
        default: {
            console.error(`Unhandled event type ${event.type}`);
            break;
        }
    }

    res.json({received: true});
}