import cookieParser from "cookie-parser";
import express from "express";
import cors from 'cors';
import connectDB from "./configs/db.js";
import 'dotenv/config';
import userRouter from "./routes/userRoute.js";
import sellerRouter from "./routes/sellerRoute.js";
import connectCloudinary from "./configs/cloudinary.js";
import productRouter from "./routes/productRotue.js";
import cartRouter from "./routes/cartRoute.js";
import addressRouter from "./routes/addressRoute.js";
import orderRouter from "./routes/orderRoute.js";
import { stripeWebhooks } from "./controllers/orderController.js";

const app =express();
const port = process.env.PORT || 4000;

await connectDB();
await connectCloudinary();


// Allowed Origins
const allowedOrigins = [`http://localhost:5173`, 'https://instacart-zg61.onrender.com','https://instacart-sepia.vercel.app/'];

app.post('/stripe', express.raw({type:'application/json'}), stripeWebhooks); // for webhooks of stripe
// middleware for parsing
app.use(express.json());
app.use(cookieParser());
app.use(cors({origin: allowedOrigins, credentials: true}));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.send("App is working");
});

app.use('/api/user', userRouter);
app.use('/api/seller', sellerRouter);
app.use('/api/product', productRouter);
app.use('/api/cart', cartRouter);
app.use('/api/address', addressRouter);
app.use('/api/order', orderRouter);

app.listen(port, () => {
    console.log(`app is listening on http://localhost:${port}`);
})
