import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext';
import { dummyAddress, dummyOrders } from '../assets/assets';
import axios from 'axios';

export default function MyOrders() {
    
    const [myOrders, setMyOrders] = useState([]);
    const {currency, axios, user} = useAppContext();

    const fetchMyOrders =async () => {
        // setMyOrders(dummyOrders);
        try {
            const {data} = await axios.get('/api/order/user');
            if(data.success) {
                setMyOrders(data.orders);
            }
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        if(user) {
            fetchMyOrders();

            const interval = setInterval(() => {
                fetchMyOrders();
            },10000);

            return () => {
                clearInterval(interval);
            }
        }
    },[user])

    const deliverySteps = [
    "Order Placed",
    "Assigned",
    "Picked Up",
    "Out For Delivery",
    "Delivered"
];

  return (
    <div className='mt-16 pb-16'>
        <div className='flex flex-col items-end w-max mb-8'>
            <p className='text-2xl font-medium uppercase'>My Orders</p>
            <div className='w-16 h-0.5 bg-primary rounded-full'></div>
        </div>

        {myOrders.map((order, index) => (
            <div key={index} className='border border-gray-300 rounded-lg mb-10 p-4 py-5 max-w-4xl'>
                <p className='flex justify-between md:items-center text-gray-400 md:font-medium max-md:flex-col'>
                    <span>OrderId: {order._id}</span>
                    <span>Payment: {order.paymentType}</span>
                    <span>Total Amount: {currency}{order.amount}</span>
                </p>
                {order.items.map((item, index) => (
                    <div key={index} className={`relative bg-white text-gray-500/70 ${order.items.length !== index+1 && "border-b"} 
                    border-gray-300 flex flex-col md:flex-row md:items-center justify-between p-4 py-5 md:gap-16 w-full max-w-4xl`}>

                        <div className='flex items-center mb-4 md:mb-0'>
                            <div className='bg-primary/10 p-4 rounded-lg'>
                                <img src={item.product.image[0]} alt="product-image" className='w-16 h-16'/>
                            </div>
                            <div className='ml-4'>
                                <h2 className='text-xl font-medium text-gray-800'>{item.product.name}</h2>
                                <p>Category: {item.product.category}</p>
                            </div>
                        </div>

                        <div className='flex flex-col justify-center md:ml-8 mb-4 md:mb-0'>
                            <p>Quantity: {item.quantity || "1"}</p>
                            {/* <p>Status: {order.status}</p> */}
                            <div className="mt-2">

    <p className="font-medium text-gray-800 mb-2">
        Delivery Progress
    </p>

    {deliverySteps.map((step, index) => {

        const completedSteps =
            order.trackingHistory?.map(
                track => track.status
            ) || []; // here tracking history is an array of objects, so we are mapping it to get the status of each object and storing it in completedSteps array so [{status: "Order Placed", date: "2023-08-01"}, {status: "Picked Up", date: "2023-08-02"}] => ["Order Placed", "Picked Up"] is converted into ["Order Placed", "Picked Up"] and if trackingHistory is undefined then we are returning an empty array so that it doesn't break the code

        const currentStatus = order.status;//as customer dont see timeline clearly can be confused so we display curr status diff from remain and complete status which is tick mark and remaining is circle mark so we can see clearly what is the current status of order

        const isCurrent = currentStatus === step; // check if the current status is equal to the step we are iterating over so we can highlight it in different color   
        const isCompleted =
            completedSteps.includes(step);

        return (
            <p
                key={index}
                className={`text-sm ${
                    isCurrent
            ? "text-blue-600 font-semibold"
            : isCompleted
            ? "text-green-600"
            : "text-gray-400"
                }`}
            >
                {isCurrent
            ? "🔵"
            : isCompleted
            ? "✅"
            : "⚪"}{" "} {step}
            </p>
        );
    })}

</div>
<p className="font-medium text-blue-600">
    Current Status: {order.status}
</p>

{order.assignedRider && (
    <p>
        Rider: {order.assignedRider.name}
    </p>
)}
                            <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
                        </div>
                        <p className='text-primary text-lg font-medium'>
                            Amount:{currency}{item.product.offerPrice * item.quantity}
                        </p>

                    </div>
                ))}
            </div>
        ))}
    </div>
  )
}


// optimized code 
/*const x = 10; ❌ JavaScript statements are not allowed directly inside JSX.
so we need to write incside func ok 
{myOrders.map((order) => {

    const completedSteps =
        order.trackingHistory?.map(
            track => track.status
        ) || [];

    return (
        <div>

            {deliverySteps.map((step,index) => {

                const isCompleted =
                    completedSteps.includes(step);

                return (
                    <p key={index}>
                        {isCompleted ? "✅" : "⚪"} {step}
                    </p>
                );

            })}

        </div>
    );

})}
*/