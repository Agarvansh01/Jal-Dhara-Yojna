
import React, { useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import { doc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
import { auth, db } from '../../services/firebase';

interface SignupViewProps {
    onShowLogin: () => void;
    showMessage: (text: string, type: 'success' | 'error' | 'info') => void;
    setIsLoading: (isLoading: boolean) => void;
}

const SignupView: React.FC<SignupViewProps> = ({ onShowLogin, showMessage, setIsLoading }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [age, setAge] = useState('');
    const [city, setCity] = useState('');

    const handleSignUp = async () => {
        if (!name.trim() || !email.trim() || !password.trim() || !age.trim() || !city.trim()) {
            showMessage("Please complete all fields.", "error");
            return;
        }

        setIsLoading(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            await updateProfile(user, { displayName: name });
            
            await setDoc(doc(db, 'users', user.uid), {
                name,
                age: parseInt(age),
                city,
                email,
                created_at: serverTimestamp()
            });

            showMessage("Account created successfully! Please sign in.", "success");
            onShowLogin();
        } catch (error: any) {
            console.error("Sign-up failed:", error);
            showMessage(`Sign-up failed: ${error.message}`, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const formFields = [
        { id: 'signupName', label: 'Name', type: 'text', placeholder: 'Enter your full name', value: name, setter: setName },
        { id: 'signupEmail', label: 'Email', type: 'email', placeholder: 'Enter your email', value: email, setter: setEmail },
        { id: 'signupPassword', label: 'Password', type: 'password', placeholder: 'Create a password', value: password, setter: setPassword },
        { id: 'signupAge', label: 'Age', type: 'number', placeholder: 'Enter your age', value: age, setter: setAge },
        { id: 'signupCity', label: 'City', type: 'text', placeholder: 'Enter your city', value: city, setter: setCity },
    ];

    return (
        <section>
            <div className="max-w-lg mx-auto my-10 p-8 bg-white rounded-xl shadow-lg">
                <h2 className="text-center text-3xl font-bold text-blue-600 mb-6">Sign Up</h2>
                {formFields.map(field => (
                    <div className="mb-5" key={field.id}>
                        <label htmlFor={field.id} className="block mb-2 font-semibold text-slate-700">{field.label}</label>
                        <input 
                            type={field.type} 
                            id={field.id} 
                            value={field.value}
                            onChange={(e) => field.setter(e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                        />
                    </div>
                ))}
                <button onClick={handleSignUp} className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-cyan-400 transition-colors">
                    Sign Up
                </button>
                <a href="#" onClick={(e) => { e.preventDefault(); onShowLogin(); }} className="block text-center mt-4 text-blue-600 font-semibold">
                    Already have an account? Sign In
                </a>
            </div>
        </section>
    );
};

export default SignupView;