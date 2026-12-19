import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

export default function RiderRegister() {

    const { axios, navigate } = useAppContext();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            const { data } = await axios.post(
                '/api/user/rider/register',
                {
                    name,
                    email,
                    password,
                    phone
                }
            );

            if (data.success) {

                toast.success(
                    'Registration submitted. Wait for seller approval.'
                );

                navigate('/');

            } else {

                toast.error(data.message);

            }

        } catch (error) {

            toast.error(error.message);

        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center">

            <form
                onSubmit={handleSubmit}
                className="shadow-lg border rounded-lg p-8 w-full max-w-md"
            >

                <h2 className="text-2xl font-semibold mb-6 text-center">
                    Rider Registration
                </h2>

                <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) =>
                        setName(e.target.value)
                    }
                    className="w-full border p-2 rounded mb-4"
                    required
                />

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) =>
                        setEmail(e.target.value)
                    }
                    className="w-full border p-2 rounded mb-4"
                    required
                />

                <input
                    type="text"
                    placeholder="Phone Number"
                    value={phone}
                    onChange={(e) =>
                        setPhone(e.target.value)
                    }
                    className="w-full border p-2 rounded mb-4"
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) =>
                        setPassword(e.target.value)
                    }
                    className="w-full border p-2 rounded mb-6"
                    required
                />

                <button
                    className="w-full bg-primary text-white py-2 rounded"
                >
                    Register As Rider
                </button>

            </form>

        </div>
    );
}