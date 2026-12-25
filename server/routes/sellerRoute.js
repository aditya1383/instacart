import express from 'express';
import { approveRider, getPendingRiders, isSellerAuth, sellerLogout, selletLogin, getActiveRiders } from '../controllers/sellerController.js';
import authSeller from '../middlewares/authSeller.js';
 
 const sellerRouter = express.Router();

 sellerRouter.post('/login', selletLogin);
 sellerRouter.get('/is-auth',authSeller, isSellerAuth);
 sellerRouter.get('/logout',authSeller, sellerLogout);
sellerRouter.get("/riders/pending",authSeller,getPendingRiders);
sellerRouter.put('/rider/approve',authSeller,approveRider);
sellerRouter.get('/riders/approved',authSeller,getActiveRiders);
 export default sellerRouter;