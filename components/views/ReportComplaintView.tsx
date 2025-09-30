
import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
import { db, BASE_PATH } from '../../services/firebase';
import { UserProfile } from '../../types';

interface ReportComplaintViewProps {
    userProfile: UserProfile | null;
    showMessage: (text: string, type: 'success' | 'error' | 'info') => void;
    setIsLoading: (isLoading: boolean) => void;
    onComplaintSubmitted: () => void;
}

const ReportComplaintView: React.FC<ReportComplaintViewProps> = ({ userProfile, showMessage, setIsLoading, onComplaintSubmitted }) => {
    const [title, setTitle] = useState('');
    const [tag, setTag] = useState('pipeline');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');

    const handleSubmitComplaint = async () => {
        if (!userProfile) {
            showMessage("You must be logged in to submit a complaint.", "error");
            return;
        }
        if (!title.trim() || !description.trim() || !location.trim()) {
            showMessage('Please fill all fields.', 'error');
            return;
        }

        setIsLoading(true);
        try {
            const docRef = await addDoc(collection(db, `${BASE_PATH}/complaints`), {
                userId: userProfile.uid,
                title,
                description,
                tag,
                location,
                status: 'Pending',
                submittedBy: userProfile.name,
                timestamp: serverTimestamp()
            });
            showMessage(`Case #${docRef.id} submitted successfully!`, 'success');
            onComplaintSubmitted();
        } catch (error) {
            console.error("Complaint submission error: ", error);
            showMessage("Failed to submit complaint.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto my-10 p-8 bg-white rounded-xl shadow-lg">
                <h2 className="text-center text-3xl font-bold text-blue-600 mb-6">Report a New Complaint</h2>
                
                <div className="mb-5">
                    <label htmlFor="complaintTitle" className="block mb-2 font-semibold text-slate-700">Title</label>
                    <input type="text" id="complaintTitle" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Water Leak Near Borewell" className="w-full p-3 border border-gray-300 rounded-lg"/>
                </div>
                
                <div className="mb-5">
                    <label htmlFor="complaintTag" className="block mb-2 font-semibold text-slate-700">Tag</label>
                    <select id="complaintTag" value={tag} onChange={e => setTag(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg bg-white">
                        <option value="pipeline">Pipeline Issue</option>
                        <option value="borewell">Borewell Issue</option>
                        <option value="meter">Meter Issue</option>
                        <option value="other">Other</option>
                    </select>
                </div>

                <div className="mb-5">
                    <label htmlFor="complaintLocation" className="block mb-2 font-semibold text-slate-700">Location</label>
                    <input type="text" id="complaintLocation" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g., Ward 4, near the temple" className="w-full p-3 border border-gray-300 rounded-lg"/>
                </div>

                <div className="mb-6">
                    <label htmlFor="complaintDescription" className="block mb-2 font-semibold text-slate-700">Description</label>
                    <textarea id="complaintDescription" value={description} onChange={e => setDescription(e.target.value)} rows={6} placeholder="Describe the issue in detail." className="w-full p-3 border border-gray-300 rounded-lg"></textarea>
                </div>

                <button onClick={handleSubmitComplaint} className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-cyan-400 transition-colors">
                    Submit Complaint
                </button>
            </div>
        </section>
    );
};

export default ReportComplaintView;