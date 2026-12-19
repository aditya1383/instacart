import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Navbar from './components/Navbar'
import { Route, Routes, useLocation,Navigate } from 'react-router-dom'
import Home from './pages/Home'
import {Toaster} from 'react-hot-toast';
import Footer from './components/Footer'
import { useAppContext } from './context/AppContext'
import Login from './components/Login'
import AllProducts from './pages/AllProducts'
import ProductCategory from './pages/ProductCategory'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import AddAddress from './pages/AddAddress'
import MyOrders from './pages/MyOrders'
import SellerLogin from './components/seller/SellerLogin'
import SellerLayout from './pages/seller/SellerLayout'
import AddProduct from './pages/seller/AddProduct'
import ProductList from './pages/seller/ProductList'
import Orders from './pages/seller/Orders'
import Riders from './pages/seller/Riders'
import Loading from './components/Loading'
import RiderDashboard from './pages/rider/RiderDashboard'
import RiderRegister from './pages/rider/RiderRegister';
import RiderLayout from './pages/rider/RiderLayout'

function App() {
  
  const location = useLocation();

  const isSellerPath = location.pathname.includes("seller");
  const isRiderPath = location.pathname.includes("rider");
  const {showUserLogin, isSeller,user} = useAppContext();
  return (
   <div className='text-default min-h-screen text-gray-700 bg-white'>
    {isSellerPath || isRiderPath ? null : <Navbar/>}
    
    {showUserLogin ? <Login /> : null}
    <Toaster />

    <div className={`${(isSellerPath || isRiderPath) ? "" : 'px-6 md:px-16 lg:px-24 xl:px-32'}`}>
      <Routes>
        <Route path='/' element={
        user?.role === "rider"
            ? <Navigate to="/rider" replace />
            : <Home />
    } />
        <Route  path='/products' element={<AllProducts />}/>
        <Route path='/products/:category' element={<ProductCategory />} />
        <Route path='/products/:category/:id' element={<ProductDetails/>} />
        <Route path='/cart' element={<Cart/>} />
        <Route path='/add-address' element={<AddAddress />}></Route>
        <Route path='/my-orders' element={<MyOrders />} />
        <Route path='/loader' element={<Loading/>} />
        <Route path='/rider' element={user?.role === "rider" ? <RiderLayout /> : <Navigate to="/" replace />}>
{/*  i am telling here its like /rider/ so dashboard and my delivery then if we add proifle so /rider/profile ok */}
    <Route
        index
        element={<RiderDashboard />}
    />

</Route>
        <Route path='/rider-register' element={<RiderRegister />} />
        <Route path='/seller' element={isSeller ? <SellerLayout/> : <SellerLogin />}>
           <Route index element={isSeller ? <AddProduct /> : null} />
           <Route path='product-list' element={<ProductList />} />
           <Route path='orders' element={<Orders/>} />
           <Route path='riders' element={<Riders />} />

        </Route> 
        {/* if seller login so dont show any other show login */}
      </Routes>
    </div>
    {!(isSellerPath || isRiderPath)  && <Footer/>}
   </div>
  )
}

export default App
