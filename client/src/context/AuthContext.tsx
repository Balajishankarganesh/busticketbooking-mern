import React, { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface User {
    _id: string;
    name: string;
    email: string;
    role: string;
    token: string;
}

interface AuthContextType {
    user: User | null;
    login: (userInfo: User) => void;
    logout: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    // Remove useNavigate here because AuthProvider is inside Router in App.tsx but 
    // we need to support usage outside of immediate navigation if possible, but 
    // usually AuthProvider wraps App, or is inside Router. 
    // In App.tsx: Router -> AuthProvider. So we CAN use useNavigate IF we ensure 
    // AuthProvider is a child of Router. 
    // Let's check App.tsx: <Router><AuthProvider>... So yes, we can use useNavigate?
    // Wait, `useNavigate` may not be safe if `AuthProvider` is initializing.
    // Actually, usually we store token in localStorage and redirect only on specific actions.

    // Changing to not use useNavigate inside the provider immediately to avoid complexity if not nested correctly yet.
    // Instead we'll let components handle navigation or expose navigate.

    useEffect(() => {
        const userInfo = localStorage.getItem('userInfo');
        if (userInfo) {
            setUser(JSON.parse(userInfo));
        }
        setLoading(false);
    }, []);

    const login = (userInfo: User) => {
        setUser(userInfo);
        localStorage.setItem('userInfo', JSON.stringify(userInfo));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('userInfo');
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = React.useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
