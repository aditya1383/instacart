import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

export default function RiderDashboard() {

    const { axios } = useAppContext();

    const [orders, setOrders] = useState([]);

    const fetchOrders = async () => {
        try {

            const { data } = await axios.get(
                '/api/order/rider'
            );

            if (data.success) {

                setOrders(data.orders);

            } else {

                toast.error(data.message);

            }

        } catch (error) {

            toast.error(error.message);

        }
    };

    const updateStatus = async (orderId, status) => {
    try {

        const { data } = await axios.put(
            '/api/order/update-status',
            {
                orderId,
                status
            }
        );

        if (data.success) {

            toast.success(data.message);

            fetchOrders();

        } else {

            toast.error(data.message);

        }

    } catch (error) {

        toast.error(error.message);

    }
};

    useEffect(() => {
        fetchOrders();

        const interval = setInterval(() => {
            fetchOrders();
        },10000);

        return () => {
            clearInterval(interval);
        }
    }, []);

    return (
        <div className="flex-1 p-10">

            <h2 className="text-xl font-medium mb-6">
                My Deliveries
            </h2>

            {orders.length === 0 ? (
                <p>No assigned deliveries</p>
            ) : (
                orders.map((order) => (
                    <div
                        key={order._id}
                        className="border rounded p-4 mb-4"
                    >
                        <p>
                            Order ID: {order._id}
                        </p>

                        <p>
                            Status: {order.status}
                        </p>

                        <p>
                            Amount: ₹{order.amount}
                        </p>
                        <div className="flex gap-2 mt-3">

    {/* <button
        onClick={() =>
            updateStatus(
                order._id,
                "Picked Up"
            )
        }
        className="bg-blue-500 text-white px-3 py-1 rounded"
    >
        Picked Up
    </button>

    <button
        onClick={() =>
            updateStatus(
                order._id,
                "Out For Delivery"
            )
        }
        className="bg-orange-500 text-white px-3 py-1 rounded"
    >
        Out For Delivery
    </button>

    <button
        onClick={() =>
            updateStatus(
                order._id,
                "Delivered"
            )
        }
        className="bg-green-500 text-white px-3 py-1 rounded"
    >
        Delivered
    </button>  riders can directly do anything like assign then directly delivered while missing between anthing so we want process step by step*/}

    {/*  now rider can update timeline step by step only */}
    <div className="mt-3">

    {order.status === "Assigned" && (
        <button
            onClick={() =>
                updateStatus(
                    order._id,
                    "Picked Up"
                )
            }
            className="bg-blue-500 text-white px-3 py-1 rounded"
        >
            Picked Up
        </button>
    )}

    {order.status === "Picked Up" && (
        <button
            onClick={() =>
                updateStatus(
                    order._id,
                    "Out For Delivery"
                )
            }
            className="bg-orange-500 text-white px-3 py-1 rounded"
        >
            Out For Delivery
        </button>
    )}

    {order.status === "Out For Delivery" && (
        <button
            onClick={() =>
                updateStatus(
                    order._id,
                    "Delivered"
                )
            }
            className="bg-green-500 text-white px-3 py-1 rounded"
        >
            Delivered
        </button>
    )}

    {order.status === "Delivered" && (
        <p className="font-medium text-green-600">
            ✅ Delivery Completed
        </p>
    )}

</div>
</div>
                    </div>
                    
                ))
            )}

        </div>
    );
}