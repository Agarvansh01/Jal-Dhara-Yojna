import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, User } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';

import { auth, db } from './services/firebase';
import { View, UserProfile } from './types';

import Header from './components/Header';
import LoginView from './components/LoginView';
import AdminLoginView from './components/AdminLoginView';
import SignupView from './components/SignupView';
import MainView from './components/MainView';
import ReportComplaintView from './components/ReportComplaintView';
import TrackComplaintView from './components/TrackComplaintView';
import AdminDashboardView from './components/AdminDashboardView';

// --- Inlined Components ---

const Footer: React.FC = () => {
    return (
        <footer className="text-center p-5 bg-slate-900 text-white mt-10">
            <p>📞 Helpline: +91 62804-36238 | 📧 zendesk429@gmail.com</p>
            <p>&copy; 2025 Jal Dhara Yojana. All rights reserved.</p>
        </footer>
    );
};

interface MessageBoxProps {
    message: string;
    type: 'success' | 'error' | 'info';
    onClose: () => void;
}

const MessageBox: React.FC<MessageBoxProps> = ({ message, type }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setVisible(true); // Trigger fade-in
    }, []);


    const baseClasses = "fixed top-5 left-1/2 -translate-x-1/2 p-4 rounded-lg text-white font-bold shadow-lg z-[1000] transition-all duration-500 min-w-[300px] text-center";
    
    const typeClasses = {
        success: "bg-green-500",
        error: "bg-red-500",
        info: "bg-blue-600"
    };

    return (
        <div className={`${baseClasses} ${typeClasses[type]} ${visible ? 'top-8 opacity-100' : 'top-5 opacity-0'}`}>
            {message}
        </div>
    );
};

const Spinner: React.FC<{ show: boolean }> = ({ show }) => {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-white bg-opacity-75 flex justify-center items-center z-[1000]">
             <div className="w-10 h-10 border-[5px] border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
    );
};


// --- Main App Component ---

const App: React.FC = () => {
    const [currentView, setCurrentView] = useState<View>(View.Main);
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

    const showMessage = (text: string, type: 'success' | 'error' | 'info') => {
        setMessage({ text, type });
        setTimeout(() => setMessage(null), 3000);
    };

    const handleNavigation = (view: View) => {
        if (view === View.ReportComplaint && !user) {
            showMessage("Please log in to report a case.", "error");
            setCurrentView(View.Login);
        } else {
            setCurrentView(view);
        }
    };

    useEffect(() => {
        // HACK: The Google Translate script expects this function to be on the window scope.
        (window as any).googleTranslateElementInit = function () {
            new (window as any).google.translate.TranslateElement({
                pageLanguage: 'en',
                includedLanguages: 'en,hi,te,ta,kn,mr,bn,gu,pa,ur',
                layout: (window as any).google.translate.TranslateElement.InlineLayout.SIMPLE
            }, 'google_translate_element');
        };
    }, []);

    const fetchUserProfile = useCallback(async (firebaseUser: User) => {
        setIsLoading(true);
        try {
            if (firebaseUser.email === 'admin@panchayat.in') {
                setUserProfile({
                    uid: firebaseUser.uid,
                    name: 'Admin',
                    role: 'admin',
                    email: firebaseUser.email || ''
                });
                setCurrentView(View.AdminDashboard);
            } else {
                const userDocSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
                if (userDocSnap.exists()) {
                    const userData = userDocSnap.data();
                    setUserProfile({
                        uid: firebaseUser.uid,
                        name: userData.name,
                        role: 'villager',
                        email: userData.email
                    });
                } else {
                     setUserProfile({
                        uid: firebaseUser.uid,
                        name: firebaseUser.displayName || 'Villager',
                        role: 'villager',
                        email: firebaseUser.email || ''
                    });
                }
                setCurrentView(View.Main);
            }
        } catch (error) {
            console.error("Error fetching user profile:", error);
            showMessage("Could not load user profile.", "error");
            // Fallback for safety
            setUserProfile({ uid: firebaseUser.uid, name: 'Villager', role: 'villager', email: firebaseUser.email || '' });
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);
                // Fetch profile only if not already loaded or if the logged-in user has changed.
                if (!userProfile || userProfile.uid !== firebaseUser.uid) {
                    fetchUserProfile(firebaseUser);
                }
            } else {
                setUser(null);
                setUserProfile(null);
                setCurrentView(View.Main);
                setIsLoading(false);
            }
        });

        return () => unsubscribe();
    }, [fetchUserProfile, userProfile]);


    const renderView = () => {
        switch (currentView) {
            case View.Login:
                return <LoginView onShowSignup={() => setCurrentView(View.Signup)} showMessage={showMessage} setIsLoading={setIsLoading} />;
            case View.AdminLogin:
                return <AdminLoginView showMessage={showMessage} setIsLoading={setIsLoading} />;
            case View.Signup:
                return <SignupView onShowLogin={() => setCurrentView(View.Login)} showMessage={showMessage} setIsLoading={setIsLoading} />;
            case View.ReportComplaint:
                return <ReportComplaintView userProfile={userProfile} showMessage={showMessage} setIsLoading={setIsLoading} onComplaintSubmitted={() => setCurrentView(View.Main)} />;
            case View.TrackComplaint:
                return <TrackComplaintView showMessage={showMessage} setIsLoading={setIsLoading} />;
            case View.AdminDashboard:
                return userProfile?.role === 'admin' ? <AdminDashboardView showMessage={showMessage} setIsLoading={setIsLoading} /> : <MainView onNavigate={handleNavigation} showMessage={showMessage} />;
            case View.Main:
            default:
                return <MainView onNavigate={handleNavigation} showMessage={showMessage} />;
        }
    };

    return (
        <div className="flex flex-col min-h-screen">
            <Header userProfile={userProfile} onNavigate={handleNavigation} setCurrentView={setCurrentView} />
            <main className="flex-grow">
                {isLoading ? <Spinner show={true} /> : <div key={currentView} className="animate-fade-in">{renderView()}</div>}
            </main>
            <Footer />
            {message && <MessageBox message={message.text} type={message.type} onClose={() => setMessage(null)} />}
        </div>
    );
};

export default App;