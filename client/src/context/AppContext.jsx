import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dummyAddress, dummyProducts } from "../assets/assets";
import axios from 'axios';
import toast from "react-hot-toast";
export const AppContext = createContext();

axios.defaults.withCredentials = true; // so it will send cookie in api req
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

export const AppContextProvider = ({children}) => {

    const currency = import.meta.env.VITE_CURRENCY ;

    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isSeller, setIsSeller] = useState(false);
    const [showUserLogin, setShowUserLogin] = useState(false);
    const [products, setProducts] = useState([]);

    const [cartItems, setCartItems] = useState({});

    const [searchQuery, setSearchQuery] = useState({});

    // after making backend only
    //fetch seller status
    const fetchSeller = async() => {
        try {
            const {data} = await axios.get('/api/seller/is-auth');
            if(data.success) {
                setIsSeller(true);
            }else {
                setIsSeller(false);
            }
        } catch (error) {
            setIsSeller(false); // when component get loaded call this func
        }
    }

    // fetch user Auth status amd user data and cart items
    const fetchUser = async() => {
        try {
            const {data} = await axios.get('/api/user/is-auth');
        setUser(data.user);
        setCartItems(data.user.cartItems);
        } catch (error) {
            setUser(null);
        }
    }

    const fetchProducts = async() => {
        // setProducts(dummyProducts)
        try {
            const {data} = await axios.get("/api/product/list");
            if(data.success) {
                setProducts(data.products);
            }else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(data.message);
        }
    }


    const addToCart = (itemId) => {
        let cartData = structuredClone(cartItems);

        if(cartData[itemId]) {
            cartData[itemId] += 1;
        }else {
            cartData[itemId] = 1;
        }

        setCartItems(cartData);
        toast.success("Added to Cart");
    }

    const updateCartItem = (itemId, quantity) => {
        let cartData = structuredClone(cartItems);
        cartData[itemId] = quantity;
        setCartItems(cartData);
        toast.success("Cart updated");
    }

    const removeFromCart = (itemId) => {
        let cartData = structuredClone(cartItems);
        if(cartData[itemId]) {
            cartData[itemId] -=1;
            if(cartData[itemId] == 0) {
                delete cartData[itemId];
            }
        }

        toast.success("Remove From cart");
        setCartItems(cartData);
    }

    
    // get total cart items and upadte that in navbar ok
    const getCartCount = () => {
        let totalCount = 0;
        for(const item in cartItems) {
            totalCount += cartItems[item];
        }

        return totalCount;
    }

    //get total amount
    const getCartAmount = () => {
        let totalAmount = 0;
        for(const items in cartItems) {
            let itemInfo = products.find((product) => product._id == items); // in product ther are many thng we go to offerprice ok
            if(cartItems[items] > 0) {
                totalAmount += itemInfo.offerPrice * cartItems[items];
            }
        }

        return Math.floor(totalAmount * 100) / 100;
    }

    useEffect(() => {
        fetchUser();
        fetchSeller();
        fetchProducts();
    },[]);

    //it is use for cartitems update
    useEffect(() =>{
        const updateCart = async() => {
            try {
                const {data} = await axios.post('/api/cart/update', {cartItems});
                if(!data.success) {
                    toast.error(data.message);
                }
            } catch (error) {
                toast.error(data.message);
            }
        }

        if(user) {
            updateCart();
        }
    },[cartItems]);


    const value = {navigate, user, setUser, isSeller, setIsSeller, showUserLogin, setShowUserLogin, products, setProducts, currency,cartItems, setCartItems, addToCart, removeFromCart, updateCartItem,
        searchQuery, setSearchQuery, getCartAmount, getCartCount, axios,fetchProducts
    };

    return <AppContext.Provider value={value}>
        {children}
    </AppContext.Provider>
}

export const useAppContext = () => {
    return useContext(AppContext);
}