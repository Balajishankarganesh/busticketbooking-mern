import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import BusDetails from './pages/BusDetails';
import AdminDashboard from './pages/AdminDashboard';
import Navbar from './components/Navbar';

const queryClient = new QueryClient();

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <Router>
                <AuthProvider>
                    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
                        <Navbar />
                        <main className="p-4">
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />
                                <Route path="/bus/:id" element={<BusDetails />} />
                                <Route path="/admin" element={<AdminDashboard />} />
                            </Routes>
                        </main>
                    </div>
                </AuthProvider>
            </Router>
        </QueryClientProvider>
    )
}

export default App
