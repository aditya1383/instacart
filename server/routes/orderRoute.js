import express from 'express';
import authUser from '../middlewares/authUser.js';
import { assignRider, getAllOrders, getRidersOrders, getUserOrders, placeOrderCOD, placeOrderStripe, updateOrderStatus } from '../controllers/orderController.js';
import authSeller from '../middlewares/authSeller.js';


const orderRouter = express.Router();

orderRouter.post('/cod', authUser, placeOrderCOD);
orderRouter.get('/user', authUser, getUserOrders);
orderRouter.get('/seller', authSeller, getAllOrders);
orderRouter.get('/rider', authUser,getRidersOrders);
orderRouter.put('/update-status',authUser,updateOrderStatus);
orderRouter.put('/assign-rider', authSeller,assignRider);
orderRouter.post('/stripe', authUser, placeOrderStripe);



export default orderRouter;