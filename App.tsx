

import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, User } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';

import { auth, db } from './services/firebase';
import { View, UserProfile } from './types';

import Header from './components/Header';
import Footer from './components/Footer';
import LoginView from './components/views/LoginView';
import AdminLoginView from './components/views/AdminLoginView';
import SignupView from './components/views/SignupView';
import MainView from './components/views/MainView';
import ReportComplaintView from './components/views/ReportComplaintView';
import TrackComplaintView from './components/views/TrackComplaintView';
import AdminDashboardView from './components/views/AdminDashboardView';
import MessageBox from './components/MessageBox';
import Spinner from './components/Spinner';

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