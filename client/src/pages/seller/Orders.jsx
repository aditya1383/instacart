import React, { useEffect, useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import { assets, dummyOrders } from '../../assets/assets';
// import axios from 'axios';
import toast from 'react-hot-toast';
import { data } from 'react-router-dom';

export default function Orders() {
  const {currency,axios} = useAppContext();
  const [orders, setOrders] = useState([]);
  const [riders,setRiders] = useState([]);
  const [selectedRiders, setSelectedRiders] = useState({});

  const fetchOrders = async() => {
    // setOrders(dummyOrders);
    try {
        const {data} = await axios('/api/order/seller');
        if(data.success) {
            setOrders(data.orders);
        }else {
            toast.error(data.message);
        }
    } catch (error) {
        toast.error(data.error);
    }
  }

  const assignRider = async (orderId) => {
    try {

        const riderId = selectedRiders[orderId];

        if (!riderId) {
            return toast.error("Please select a rider");
        }

        const { data } = await axios.put(
            '/api/order/assign-rider',
            {
                orderId,
                riderId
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
}

  const fetchRiders = async () => {
    try {

        const { data } = await axios.get(
            '/api/seller/riders/approved'
        );

        if (data.success) {

            setRiders(data.riders);

        } else {

            toast.error(data.message);

        }

    } catch (error) {

        toast.error(error.message);

    }
}


  useEffect(() => {
    fetchOrders();
     fetchRiders();
  },[]);

  return (
    <div className='no-scrollbar flex-1 h-[95vh] overflow-y-scroll'>
      <div className="md:p-10 p-4 space-y-4">
            <h2 className="text-lg font-medium">Orders List</h2>
            {orders.map((order, index) => (
                <div key={index} className="flex flex-col md:items-center md:flex-row justify-between gap-5 p-5 max-w-4xl rounded-md border border-gray-300 text-gray-800">
                    <div className="flex gap-5 max-w-80">
                        <img className="w-12 h-12 object-cover" src={assets.box_icon} alt="boxIcon" />
                        <div>
                            {order.items.map((item, index) => (
                                <div key={index} className="flex flex-col">
                                    <p className="font-medium">
                                        {item.product.name} {" "} <span className='text-primary'>x {item.quantity}</span>
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="text-sm md:text-base text-black/60">
                        <p className='text-black/80'>{order.address.firstName} {order.address.lastName}</p>
                        <p>{order.address.street}, {order.address.city}</p>
                        <p>{order.address.state},{order.address.zipcode}, {order.address.country}</p>
                    </div>

                    <p className="font-medium text-lg my-auto">{currency}{order.amount}</p>

                    <div className="flex flex-col text-sm md:text-base text-black/60">
                        <p>Method: {order.paymentType}</p>
                        <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
                        <p>Payment: {order.isPaid ? "Paid" : "Pending"}</p>
                    </div>
                   <div className="flex flex-col gap-2">

    {order.assignedRider ? (

        <div className="bg-green-50 border border-green-200 rounded p-3">

            <p className="text-green-700 font-medium">
                ✅ Assigned To:
                {" "}
                {order.assignedRider.name}
            </p>

        </div>

    ) : (

        <>
            <select
                value={selectedRiders[order._id] || ""}
                onChange={(e) =>
                    setSelectedRiders({
                        ...selectedRiders,
                        [order._id]: e.target.value
                    })
                }
                className="border px-3 py-2 rounded"
            >
                <option value="">
                    Select Rider
                </option>

                {riders.map((rider) => (

                    <option
                        key={rider._id}
                        value={rider._id}
                    >
                        {rider.name}
                    </option>

                ))}

            </select>

            <button
                onClick={() =>
                    assignRider(order._id)
                }
                className="bg-primary text-white px-4 py-2 rounded"
            >
                Assign Rider
            </button>
        </>
    )}

</div>
                </div>
            ))}
        </div>
    </div>
  )
}
