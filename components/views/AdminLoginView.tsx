

import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import { auth } from '../../services/firebase';

interface AdminLoginViewProps {
    showMessage: (text: string, type: 'success' | 'error' | 'info') => void;
    setIsLoading: (isLoading: boolean) => void;
}

const AdminLoginView: React.FC<AdminLoginViewProps> = ({ showMessage, setIsLoading }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleAdminSignIn = async () => {
        if (email !== 'admin@panchayat.in' || password !== 'admin123') {
            showMessage("Invalid admin credentials.", "error");
            return;
        }

        setIsLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            showMessage("Admin login successful.", "success");
            // App.tsx's onAuthStateChanged will handle navigation
        } catch (error) {
            console.error("Admin sign-in failed:", error);
            showMessage("Admin sign-in failed. Please check credentials.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section>
            <div className="max-w-lg mx-auto my-10 p-8 bg-white rounded-xl shadow-lg">
                <h2 className="text-center text-3xl font-bold text-blue-600 mb-6">Admin Login</h2>
                <div className="mb-5">
                    <label htmlFor="adminEmail" className="block mb-2 font-semibold text-slate-700">Email</label>
                    <input 
                        type="email" 
                        id="adminEmail" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter admin email" 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                </div>
                <div className="mb-6">
                    <label htmlFor="adminPassword" className="block mb-2 font-semibold text-slate-700">Password</label>
                    <input 
                        type="password" 
                        id="adminPassword" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter admin password" 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                </div>
                <button 
                    onClick={handleAdminSignIn} 
                    className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-cyan-400 transition-colors"
                >
                    Admin Sign In
                </button>
            </div>
        </section>
    );
};

export default AdminLoginView;