import User from "../models/User.js";
import bcrypt  from 'bcryptjs';
import jwt from 'jsonwebtoken';


// to register a user when it hit this :/api/register/user
export const register = async (req, res) => {
    try {
        const {email, password, name} = req.body;

        if(!email || !password || !name) {
           return res.json({ success: false, message:'Missing Details'});
        }

        const existingUser = await User.findOne({email});

        if(existingUser) {
            return res.json({success: false, message:"User Already Exists"});
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({name, email, password:hashedPassword, role:"customer",accountStatus:"active"});

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: '7d'}); // token will be send in response ok and for that a unique id will be given along with secret which is sign token

        // in res we send cookie also
        res.cookie('token', token, {
            httpOnly: true, // prevent js to access cookie
            secure: process.env.NODE_ENV ==='production' ? true: false, //use secure cookien in production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', // csrf protection
            maxAge: 7*24*60*60*1000, // cookie expiration
        })

        return res.json({success: true, user:{email:user.email, name: user.name,role:user.role,accountStatus:user.accountStatus}}); // we send email and name in response
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message});
    }
}

// login user when it hit this :/api/user/login

export const login = async (req, res) => {
    try {
        const {email, password} = req.body;

        if(!email || !password) {
            return res.json({success:false, message:"Email and password are required"});
        }

        const user = await User.findOne({email});

        if(!user) {
            return res.json({success:false, message:"Invalid email and password"});
        }

        const ismatch = await bcrypt.compare(password, user.password);
        if(!ismatch) {
            return res.json({success:false, message:"Invalid email or password"});
        }

        // for rider 
        if(user.role === "rider" && user.accountStatus === "pending") {
            return res.json({success:false, message:"Your rider account is waiting for seller approval"});
        }

        const token = jwt.sign({id:user._id}, process.env.JWT_SECRET, {expiresIn: '7d'}); // id is something that we sign or encode

        res.cookie('token', token, {
            httpOnly: true, // prevent js to access cookie
            secure: process.env.NODE_ENV ==='production' ? true: false, //use secure cookien in production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', // csrf protection
            maxAge: 7*24*60*60*1000, // cookie expiration
        });

         return res.json({success: true, user:{email:user.email, name: user.name,role:user.role,
        accountStatus:user.accountStatus}}); 
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message});
    }
}

// create end point to verify user is login or not if its login then we extract user details from sign cookie(token) for that we create middleware ok

//check auth : /api/user/is-auth
export const isAuth = async (req, res) => {
    try {
        const {userId} = req;
        const user = await User.findById(userId).select('-password');
        return res.json({success:true, user}); // we give them the user after checking if it is auth or not from checking whether suerId is there which we set during middleware
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message});
    }
}

// logout user : /api/user/logout
export const logout = async (req, res) => {
    try {
        res.clearCookie('token', {
             httpOnly: true, // prevent js to access cookie
            secure: process.env.NODE_ENV ==='production' ? true: false, //use secure cookien in production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', // csrf protection
        });

        return res.json({success:true, message:"Logged out"});
    } catch (error) {
        console.log(error.message);
        res.json({success:false, message:error.message});
    }
}

// for seller login we write env variable in .env file and then we check if the email and password is same as env variable then we give them token and cookie otherwise we give them error message

// rider registration : /api/rider/register
export const registerRider = async (req, res) => {
    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.json({
                success: false,
                message: "Missing Details"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.json({
                success: false,
                message: "User Already Exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name,
            email,
            password: hashedPassword,
            role: "rider",
            accountStatus: "pending",
        });

        return res.json({
            success: true,
            message: "Rider registration submitted. Waiting for seller approval."
        });

    } catch (error) {
        console.log(error.message);

        res.json({
            success: false,
            message: error.message
        });
    }
}