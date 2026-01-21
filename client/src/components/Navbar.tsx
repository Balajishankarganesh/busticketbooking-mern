import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bus, User as UserIcon, LogOut } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center text-blue-600 hover:text-blue-700">
                            <Bus className="h-8 w-8 mr-2" />
                            <span className="font-bold text-xl">BusBooker</span>
                        </Link>
                    </div>
                    <div className="flex items-center space-x-4">
                        {user ? (
                            <>
                                <span className="text-gray-700 font-medium">Hello, {user.name}</span>
                                {user.role === 'admin' && (
                                    <Link to="/admin" className="text-gray-600 hover:text-blue-600">
                                        Dashboard
                                    </Link>
                                )}
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center text-red-500 hover:text-red-700 font-medium"
                                >
                                    <LogOut className="h-5 w-5 mr-1" />
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-gray-600 hover:text-blue-600 font-medium">
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                        <div className="ml-2">
                            {/* Placeholder for User Icon if needed */}
                            <UserIcon className="h-6 w-6 text-gray-400" />
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
