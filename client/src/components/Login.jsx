import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const Login = () => {
    
  const {setShowUserLogin, setUser, axios, navigate} = useAppContext(); // so when user click anywhere except login form it hide ok
  const [state, setState] = useState("login");   // login or register
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit =async (event) => {
    // e.preventDefault();
    // // handle login/register logic here
    // setUser({
    //     email: "test@gmail.com",
    //     name: "adit"
    // })

    // setShowUserLogin(false) // to hide login again

    // user status func in appcontext jsut like seller one

    try {
      event.preventDefault();
      const {data} = await axios.post(`/api/user/${state}`, {name, email, password});

      if(data.success) {
        setUser(data.user);
        navigate('/');
        setShowUserLogin(false);
      }else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };


  return (
    <div onClick={() => setShowUserLogin(false)} className="fixed top-0 bottom-0 left-0 right-0 flex items-center text-sm text-gray-600  bg-black/50 z-30">
      <form
       onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white shadow-lg rounded-xl p-8"
      >
        <h1 className="text-2xl font-semibold text-gray-800 text-center">
          {state === "login" ? "Login" : "Sign Up"}
        </h1>
        <p className="text-sm text-gray-500 text-center mt-1">
          {state === "login"
            ? "Please sign in to continue"
            : "Create your account to start shopping"}
        </p>

        {state !== "login" && (
          <div className="mt-6">
            <label className="block text-sm text-gray-600 mb-1">Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full h-11 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        )}

        <div className="mt-4">
          <label className="block text-sm text-gray-600 mb-1">Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full h-11 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm text-gray-600 mb-1">Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full h-11 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {state === "login" && (
          <div className="mt-3 text-right">
            <button type="button" className="text-sm text-green-600 hover:underline">
              Forgot password?
            </button>
          </div>
        )}

        <button
          type="submit"
          className="mt-6 w-full h-11 bg-green-600 text-white rounded-lg hover:bg-green-500 transition"
        >
          {state === "login" ? "Login" : "Sign Up"}
        </button>

        <p
          onClick={() => setState(state === "login" ? "register" : "login")}
          className="text-sm text-gray-600 text-center mt-4 cursor-pointer"
        >
          {state === "login"
            ? "Don't have an account?"
            : "Already have an account?"}
          <span className="text-green-600 hover:underline ml-1">Click here</span>
        </p>
      </form>
    </div>
  );
};

export default Login;
