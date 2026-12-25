import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast'

export default function RiderLayout() {
    const {axios, navigate, setUser} = useAppContext();
    const logout = async() => {
        try {
            const {data} = await axios.get('/api/user/logout');

            if(data.success) {
                setUser(null);
                navigate('/');
                toast.success("Loggout Successful");
            }
        } catch (error) {
            toast.error(error.message);
        }
    }
    return (
        <div className="flex">

            {/* Sidebar */}

            <div className="w-64 min-h-screen border-r">

                <div className="p-5 border-b">

                    <h2 className="text-xl font-semibold">
                        Rider Panel
                    </h2>

                </div>

                <div className="p-4">

                    <NavLink
                        to="/rider"
                        className={({ isActive }) =>
                            `block p-3 rounded mb-2 ${
                                isActive
                                    ? "bg-primary text-white"
                                    : "hover:bg-gray-100"
                            }`
                        }
                    >
                        My Deliveries
                    </NavLink>
                    
                    <button
    onClick={logout}
    className="w-full text-left p-3 rounded bg-red-500 text-white"
>
    Logout
</button>

                </div>

            </div>

            {/* Page Content */}

            <div className="flex-1">

                <Outlet />

            </div>

        </div>
    );
}