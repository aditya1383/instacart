import express from 'express';
import { isSellerAuth, sellerLogout, selletLogin } from '../controllers/sellerController.js';
import authSeller from '../middlewares/authSeller.js';
 
 const sellerRouter = express.Router();

 sellerRouter.post('/login', selletLogin);
 sellerRouter.get('/is-auth',authSeller, isSellerAuth);
 sellerRouter.get('/logout',authSeller, sellerLogout);


 export default sellerRouter;