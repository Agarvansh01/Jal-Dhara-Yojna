import React from 'react';
import { signOut } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import { auth } from '../services/firebase';
import { View, UserProfile } from '../types';

interface HeaderProps {
    userProfile: UserProfile | null;
    onNavigate: (view: View) => void;
    setCurrentView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ userProfile, onNavigate, setCurrentView }) => {
    
    const handleLogout = async () => {
        try {
            await signOut(auth);
            setCurrentView(View.Main);
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    return (
        <header className="bg-gradient-to-r from-blue-600 to-cyan-400 text-white p-4 flex justify-between items-center flex-wrap shadow-md sticky top-0 z-40">
            <div className="flex items-center gap-3">
                <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2-9c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm0 4c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2z'/%3E%3C/svg%3E" alt="Jal Dhara Yojana Logo" className="h-9 w-9" />
                <h1 className="text-xl md:text-2xl font-bold">Jal Dhara Yojana</h1>
            </div>
            <div className="flex items-center gap-4 mt-2 md:mt-0">
                <nav>
                    <ul className="flex items-center gap-4 text-sm md:text-base">
                        <li><a href="#" onClick={(e) => { e.preventDefault(); onNavigate(View.Main); }} className="font-semibold hover:text-yellow-300 transition-colors">Home</a></li>
                        <li><a href="#services" className="font-semibold hover:text-yellow-300 transition-colors">Services</a></li>
                        <li><a href="#calendar" className="font-semibold hover:text-yellow-300 transition-colors">Calendar</a></li>
                        <li><a href="#announcements" className="font-semibold hover:text-yellow-300 transition-colors">Announcements</a></li>
                    </ul>
                </nav>
                 {userProfile && (
                    <span className="text-sm font-semibold hidden lg:block">Welcome, {userProfile.name}!</span>
                )}
                {userProfile ? (
                    <button onClick={handleLogout} className="bg-white text-blue-600 font-bold py-2 px-4 rounded-lg shadow hover:bg-gray-100 transition-all text-sm duration-200 active:scale-95">
                        Logout
                    </button>
                ) : (
                    <div className="flex gap-2">
                        <button onClick={() => setCurrentView(View.Login)} className="bg-white text-blue-600 font-bold py-2 px-4 rounded-lg shadow hover:bg-gray-100 transition-all text-sm duration-200 active:scale-95">
                            Login
                        </button>
                        <button onClick={() => setCurrentView(View.AdminLogin)} className="bg-gray-700 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-gray-600 transition-all text-sm duration-200 active:scale-95">
                            Admin
                        </button>
                    </div>
                )}
                 {/* Google Translate Widget Placeholder */}
                <div id="google_translate_element" className="fixed bottom-5 left-5 z-50"></div>
            </div>
        </header>
    );
};

export default Header;