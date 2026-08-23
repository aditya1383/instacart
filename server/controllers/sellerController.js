import jwt from 'jsonwebtoken'

// login seller : /api/seller/login
export const selletLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({ success: false, message: "Please provide email and password" });
        }

        if (email === process.env.SELLER_EMAIL && password === process.env.SELLER_PASSWORD) {
            const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '7d' });

            res.cookie('sellerToken', token, {
                httpOnly: true, // prevent js to access cookie
                secure: process.env.NODE_ENV === 'production' ? true : false, //use secure cookien in production
                sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', // csrf protection
                maxAge: 7 * 24 * 60 * 60 * 1000, // cookie expiration
            });

            return res.json({ success: true, message: "Logged In" });
        } else {
            return res.json({ success: false, message: "Invalid credentials" });
        }
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
}

//  seller isAuth: /api/seller/is-auth
export const isSellerAuth = async (req, res) => {
    try {
        return res.json({ success: true });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
}

// seller logout : /api/seller/logout
export const sellerLogout = async (req, res) => {
    try {
        res.clearCookie('sellerToken', {
            httpOnly: true, // prevent js to access cookie
            secure: process.env.NODE_ENV === 'production' ? true : false, //use secure cookien in production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', // csrf protection
        });

        return res.json({ success: true, message: "Logged Out" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
}
