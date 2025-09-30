
import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import { auth } from '../../services/firebase';

interface LoginViewProps {
    onShowSignup: () => void;
    showMessage: (text: string, type: 'success' | 'error' | 'info') => void;
    setIsLoading: (isLoading: boolean) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onShowSignup, showMessage, setIsLoading }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignIn = async () => {
        if (!email.trim() || !password.trim()) {
            showMessage("Email and password are required.", "error");
            return;
        }

        setIsLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            showMessage(`Welcome back!`, "success");
            // App.tsx's onAuthStateChanged will handle navigation
        } catch (error) {
            console.error("Login failed:", error);
            showMessage("Sign-in failed. Please check your credentials.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section>
            <div className="max-w-lg mx-auto my-10 p-8 bg-white rounded-xl shadow-lg animate-fade-in-up">
                <h2 className="text-center text-3xl font-bold text-blue-600 mb-6">Login</h2>
                <div className="mb-5">
                    <label htmlFor="loginEmail" className="block mb-2 font-semibold text-slate-700">Email</label>
                    <input 
                        type="email" 
                        id="loginEmail" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email" 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 transition-shadow"
                    />
                </div>
                <div className="mb-6">
                    <label htmlFor="loginPassword" className="block mb-2 font-semibold text-slate-700">Password</label>
                    <input 
                        type="password" 
                        id="loginPassword"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password" 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 transition-shadow"
                    />
                </div>
                <button 
                    onClick={handleSignIn}
                    className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-cyan-400 transition-all duration-200 active:scale-95"
                >
                    Sign In
                </button>
                <a href="#" onClick={(e) => { e.preventDefault(); onShowSignup(); }} className="block text-center mt-4 text-blue-600 font-semibold">
                    Don't have an account? Sign Up
                </a>
            </div>
        </section>
    );
};

export default LoginView;