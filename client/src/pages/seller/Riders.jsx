import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

export default function Riders() {

    const { axios } = useAppContext();

    const [riders, setRiders] = useState([]);

    const fetchPendingRiders = async () => {
        try {

            const { data } = await axios.get(
                '/api/seller/riders/pending'
            );

            if (data.success) {
                setRiders(data.riders);
            } else {
                toast.error(data.message);
            }

        } catch (error) {
            toast.error(error.message);
        }
    };

    const approveRider = async (riderId) => {
    try {

        const { data } = await axios.put(
            '/api/seller/rider/approve',
            { riderId }
        );

        if (data.success) {

            toast.success(data.message);

            fetchPendingRiders(); // after approving a rider, fetch the updated list of pending riders means recent approve rider immediately remove from list

        } else {

            toast.error(data.message);

        }

    } catch (error) {

        toast.error(error.message);

    }
};

    useEffect(() => {
        fetchPendingRiders();
    }, []);

    return (
        <div className="flex-1 p-10">

            <h2 className="text-xl font-medium mb-5">
                Pending Riders
            </h2>

            {riders.length === 0 ? (
                <p>No pending riders found</p>
            ) : (
                riders.map((rider) => (
                    <div
                        key={rider._id}
                        className="border rounded p-4 mb-4 flex justify-between items-center"
                    >
                        <div>
                            <p className="font-medium">
                                {rider.name}
                            </p>

                            <p className="text-gray-500 text-sm">
                                {rider.email}
                            </p>
                        </div>

                        <button
                        onClick={() => approveRider(rider._id)}
                            className="bg-primary text-white px-4 py-2 rounded"
                        >
                            Approve
                        </button>
                    </div>
                ))
            )}
        </div>
    );
}