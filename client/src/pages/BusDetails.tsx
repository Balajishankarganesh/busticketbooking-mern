import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Armchair } from 'lucide-react';

interface Seat {
    number: string;
    isBooked: boolean;
}

interface Bus {
    _id: string;
    name: string;
    number: string;
    from: string;
    to: string;
    departureTime: string;
    price: number;
    seats: Seat[];
    type: string;
}

const fetchBus = async (id: string) => {
    const { data } = await api.get(`/buses/${id}`);
    return data;
};

const BusDetails = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

    const { data: bus, isLoading } = useQuery<Bus>({
        queryKey: ['bus', id],
        queryFn: () => fetchBus(id!),
        enabled: !!id
    });

    const createBookingMutation = useMutation({
        mutationFn: async (bookingData: any) => {
            const { data } = await api.post('/bookings', bookingData);
            return data; // Razorpay order
        },
        onSuccess: async (order) => {
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: "INR",
                name: "BusBooker",
                description: `Booking for ${bus?.name}`,
                order_id: order.id,
                handler: async function (response: any) {
                    try {
                        await api.post('/bookings/confirm', {
                            ...response,
                            busId: bus?._id,
                            seatNumbers: selectedSeats,
                            totalAmount: bookingAmount
                        });
                        alert('Booking Successful!');
                        queryClient.invalidateQueries({ queryKey: ['bus', id] });
                        setSelectedSeats([]);
                        navigate('/');
                    } catch (error) {
                        alert('Booking verification failed');
                    }
                },
                prefill: {
                    name: user?.name,
                    email: user?.email,
                },
                theme: {
                    color: "#2563eb"
                }
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.open();
        },
        onError: (error: any) => {
            alert(error.response?.data?.message || 'Booking initiation failed');
        }
    });

    const toggleSeat = (seatNumber: string) => {
        if (selectedSeats.includes(seatNumber)) {
            setSelectedSeats(selectedSeats.filter(s => s !== seatNumber));
        } else {
            if (selectedSeats.length >= 6) {
                alert("You can only book up to 6 seats");
                return;
            }
            setSelectedSeats([...selectedSeats, seatNumber]);
        }
    };

    const bookingAmount = (bus?.price || 0) * selectedSeats.length;

    const handleBook = () => {
        if (!user) {
            navigate('/login');
            return;
        }
        if (selectedSeats.length === 0) return;

        createBookingMutation.mutate({
            busId: bus?._id,
            seatNumbers: selectedSeats,
            totalAmount: bookingAmount
        });
    };

    if (isLoading) return <div className="text-center py-10">Loading bus details...</div>;
    if (!bus) return <div className="text-center py-10">Bus not found</div>;

    return (
        <div className="max-w-7xl mx-auto py-8 px-4">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="bg-blue-600 p-6 text-white">
                    <h1 className="text-3xl font-bold">{bus.name}</h1>
                    <p className="opacity-90">{bus.type} | {bus.number}</p>
                    <div className="mt-4 flex justify-between items-center text-sm md:text-base">
                        <span>{bus.from} &rarr; {bus.to}</span>
                        <span>{new Date(bus.departureTime).toLocaleString()}</span>
                    </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Seat Map */}
                    <div className="md:col-span-2">
                        <h2 className="text-xl font-bold mb-4 text-gray-800">Select Seats</h2>
                        <div className="bg-gray-100 p-6 rounded-lg text-center flex justify-center">
                            <div className="grid grid-cols-4 gap-4 max-w-sm">
                                {bus.seats.map((seat: Seat) => (
                                    <button
                                        key={seat.number}
                                        disabled={seat.isBooked}
                                        onClick={() => toggleSeat(seat.number)}
                                        className={`
                                            w-12 h-12 rounded-md flex items-center justify-center font-bold text-sm transition
                                            ${seat.isBooked
                                                ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                                                : selectedSeats.includes(seat.number)
                                                    ? 'bg-green-500 text-white shadow-md transform scale-105'
                                                    : 'bg-white border-2 border-gray-300 hover:border-green-500 text-gray-700'
                                            }
                                        `}
                                    >
                                        <Armchair className="w-5 h-5" />
                                        <span className="sr-only">{seat.number}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="mt-4 flex gap-4 justify-center text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-white border-2 border-gray-300 rounded"></div>
                                <span>Available</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-green-500 rounded"></div>
                                <span>Selected</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-gray-400 rounded"></div>
                                <span>Booked</span>
                            </div>
                        </div>
                    </div>

                    {/* Booking Summary */}
                    <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 h-fit">
                        <h2 className="text-xl font-bold mb-4 text-gray-800">Booking Summary</h2>
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Price per seat</span>
                                <span className="font-semibold">₹{bus.price}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Selected Seats</span>
                                <span className="font-semibold">{selectedSeats.length > 0 ? selectedSeats.join(', ') : '-'}</span>
                            </div>
                            <div className="border-t pt-3 flex justify-between text-lg font-bold text-gray-900">
                                <span>Total Amount</span>
                                <span>₹{bookingAmount}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleBook}
                            disabled={selectedSeats.length === 0}
                            className={`
                                w-full py-3 rounded-md font-bold text-white transition flex items-center justify-center
                                ${selectedSeats.length === 0
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-blue-600 hover:bg-blue-700 shadow-lg'
                                }
                            `}
                        >
                            {user ? 'Proceed to Pay' : 'Login to Book'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BusDetails;
