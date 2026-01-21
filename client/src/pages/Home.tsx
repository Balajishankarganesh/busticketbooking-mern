import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

interface Bus {
    _id: string;
    name: string;
    number: string;
    from: string;
    to: string;
    departureTime: string;
    price: number;
    type: string;
}

const fetchBuses = async (from: string, to: string, date: string) => {
    let query = '?';
    if (from) query += `from=${from}&`;
    if (to) query += `to=${to}&`;
    if (date) query += `date=${date}`;
    const { data } = await api.get(`/buses${query}`);
    return data;
};

const Home = () => {
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [date, setDate] = useState('');

    const { data: buses, isLoading, refetch } = useQuery({
        queryKey: ['buses', from, to, date],
        queryFn: () => fetchBuses(from, to, date),
        enabled: true // Fetch initially too
    });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        refetch();
    };

    return (
        <div className="max-w-7xl mx-auto py-8">
            {/* Search Section */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <h1 className="text-2xl font-bold mb-6 text-gray-800">Search Buses</h1>
                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                        <label className="block text-gray-700 mb-2">From</label>
                        <input
                            type="text"
                            value={from}
                            onChange={(e) => setFrom(e.target.value)}
                            placeholder="Source City"
                            className="w-full p-2 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 mb-2">To</label>
                        <input
                            type="text"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                            placeholder="Destination City"
                            className="w-full p-2 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 mb-2">Date</label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 flex items-center justify-center font-medium transition"
                    >
                        <Search className="w-5 h-5 mr-2" />
                        Search Buses
                    </button>
                </form>
            </div>

            {/* Results Section */}
            <div className="space-y-4">
                {isLoading ? (
                    <div className="text-center py-10">Loading buses...</div>
                ) : buses?.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">No buses found for your criteria.</div>
                ) : (
                    buses?.map((bus: Bus) => (
                        <div key={bus._id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition border-l-4 border-blue-600 flex flex-col md:flex-row justify-between items-center">
                            <div className="mb-4 md:mb-0">
                                <h3 className="text-xl font-bold text-gray-800">{bus.name} <span className="text-sm font-normal text-gray-500">({bus.type})</span></h3>
                                <p className="text-gray-600 mt-1">
                                    <span className="font-semibold">{bus.from}</span> &rarr; <span className="font-semibold">{bus.to}</span>
                                </p>
                                <p className="text-sm text-gray-500 mt-1">Departs: {new Date(bus.departureTime).toLocaleString()}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold text-blue-600 mb-2">₹{bus.price}</p>
                                <Link
                                    to={`/bus/${bus._id}`}
                                    className="inline-block bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 font-medium transition"
                                >
                                    Select Seats
                                </Link>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Home;
