import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Trash2, Plus } from 'lucide-react';

interface Bus {
    _id: string;
    name: string;
    number: string;
    from: string;
    to: string;
    departureTime: string;
    arrivalTime: string;
    capacity: number;
    price: number;
    type: string;
}

const AdminDashboard = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [isAdding, setIsAdding] = useState(false);

    // Form States
    const [formData, setFormData] = useState({
        name: '', number: '', from: '', to: '',
        departureTime: '', arrivalTime: '',
        capacity: 40, price: 500, type: 'AC'
    });

    const { data: buses, isLoading } = useQuery({
        queryKey: ['adminBuses'],
        queryFn: async () => {
            const { data } = await api.get('/buses');
            return data;
        }
    });

    const createBusMutation = useMutation({
        mutationFn: async (newBus: any) => {
            const { data } = await api.post('/buses', newBus);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminBuses'] });
            setIsAdding(false);
            setFormData({
                name: '', number: '', from: '', to: '',
                departureTime: '', arrivalTime: '',
                capacity: 40, price: 500, type: 'AC'
            });
            alert('Bus added successfully');
        },
        onError: (err: any) => {
            alert(err.response?.data?.message || 'Failed to add bus');
        }
    });

    const deleteBusMutation = useMutation({
        mutationFn: async (id: string) => {
            await api.delete(`/buses/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminBuses'] });
            alert('Bus deleted');
        }
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createBusMutation.mutate(formData);
    };

    if (user?.role !== 'admin') {
        return <div className="text-center py-10 text-red-600">Access Denied. Admin only.</div>;
    }

    return (
        <div className="max-w-7xl mx-auto py-8 px-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="bg-blue-600 text-white px-4 py-2 rounded flex items-center hover:bg-blue-700 transition"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    {isAdding ? 'Cancel' : 'Add New Bus'}
                </button>
            </div>

            {isAdding && (
                <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                    <h2 className="text-xl font-bold mb-4">Add New Bus</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="name" placeholder="Bus Name (e.g. Volvo 9600)" value={formData.name} onChange={handleChange} required className="border p-2 rounded" />
                        <input name="number" placeholder="Bus Number (e.g. KA-01-AB-1234)" value={formData.number} onChange={handleChange} required className="border p-2 rounded" />
                        <input name="from" placeholder="From" value={formData.from} onChange={handleChange} required className="border p-2 rounded" />
                        <input name="to" placeholder="To" value={formData.to} onChange={handleChange} required className="border p-2 rounded" />

                        <div>
                            <label className="block text-xs uppercase text-gray-500">Departure</label>
                            <input type="datetime-local" name="departureTime" value={formData.departureTime} onChange={handleChange} required className="border p-2 rounded w-full" />
                        </div>
                        <div>
                            <label className="block text-xs uppercase text-gray-500">Arrival</label>
                            <input type="datetime-local" name="arrivalTime" value={formData.arrivalTime} onChange={handleChange} required className="border p-2 rounded w-full" />
                        </div>

                        <input type="number" name="capacity" placeholder="Capacity" value={formData.capacity} onChange={handleChange} required className="border p-2 rounded" />
                        <input type="number" name="price" placeholder="Price" value={formData.price} onChange={handleChange} required className="border p-2 rounded" />

                        <select name="type" value={formData.type} onChange={handleChange} className="border p-2 rounded">
                            <option value="AC">AC</option>
                            <option value="Non-AC">Non-AC</option>
                            <option value="Sleeper">Sleeper</option>
                            <option value="Seater">Seater</option>
                        </select>

                        <div className="md:col-span-2">
                            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 font-bold transition">
                                {createBusMutation.isPending ? 'Adding...' : 'Add Bus'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full leading-normal">
                    <thead>
                        <tr>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Bus Info</th>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Route</th>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Time</th>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Price</th>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={5} className="text-center py-4">Loading...</td></tr>
                        ) : buses?.map((bus: Bus) => (
                            <tr key={bus._id}>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                    <p className="text-gray-900 whitespace-no-wrap font-bold">{bus.name}</p>
                                    <p className="text-gray-600 whitespace-no-wrap">{bus.number}</p>
                                    <span className="bg-gray-200 text-gray-700 px-2 py-1 text-xs rounded-full">{bus.type}</span>
                                </td>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                    <p className="text-gray-900 whitespace-no-wrap">{bus.from}</p>
                                    <p className="text-gray-500 whitespace-no-wrap">to</p>
                                    <p className="text-gray-900 whitespace-no-wrap">{bus.to}</p>
                                </td>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                    <p className="text-gray-900 whitespace-no-wrap">{new Date(bus.departureTime).toLocaleDateString()}</p>
                                    <p className="text-gray-600 whitespace-no-wrap">{new Date(bus.departureTime).toLocaleTimeString()}</p>
                                </td>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                    <span className="text-gray-900 font-bold">₹{bus.price}</span>
                                </td>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm text-right">
                                    <button
                                        onClick={() => {
                                            if (window.confirm('Delete this bus?')) deleteBusMutation.mutate(bus._id);
                                        }}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminDashboard;
