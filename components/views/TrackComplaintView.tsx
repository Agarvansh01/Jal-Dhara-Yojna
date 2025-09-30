
import React, { useState } from 'react';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
import { db, BASE_PATH } from '../../services/firebase';
import { Complaint } from '../../types';

interface TrackComplaintViewProps {
    showMessage: (text: string, type: 'success' | 'error' | 'info') => void;
    setIsLoading: (isLoading: boolean) => void;
}

const TrackComplaintView: React.FC<TrackComplaintViewProps> = ({ showMessage, setIsLoading }) => {
    const [complaintId, setComplaintId] = useState('');
    const [result, setResult] = useState<Complaint | 'not_found' | null>(null);

    const handleTrackComplaint = async () => {
        if (!complaintId.trim()) {
            showMessage('Please enter a Complaint ID.', 'error');
            return;
        }
        setIsLoading(true);
        setResult(null);
        try {
            const docSnap = await getDoc(doc(db, `${BASE_PATH}/complaints`, complaintId));
            if (docSnap.exists()) {
                setResult({ ...docSnap.data(), id: docSnap.id } as Complaint);
                showMessage(`Status found for case ID: ${docSnap.id}.`, "success");
            } else {
                setResult('not_found');
                showMessage("Complaint not found.", "error");
            }
        } catch (error) {
            console.error("Error fetching complaint:", error);
            showMessage("Failed to fetch complaint details.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto my-10 p-8 bg-white rounded-xl shadow-lg">
                <h2 className="text-center text-3xl font-bold text-blue-600 mb-2">Track a Complaint</h2>
                <p className="text-center text-gray-600 mb-6">Enter your complaint ID to get the latest status.</p>
                
                <div className="mb-5">
                    <label htmlFor="complaintIdInput" className="block mb-2 font-semibold text-slate-700">Complaint ID</label>
                    <input type="text" id="complaintIdInput" value={complaintId} onChange={e => setComplaintId(e.target.value)} placeholder="Enter Complaint ID" className="w-full p-3 border border-gray-300 rounded-lg"/>
                </div>
                
                <button onClick={handleTrackComplaint} className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-cyan-400 transition-colors">
                    Track
                </button>

                <div className="mt-8">
                    {result === 'not_found' && <p className="text-center text-red-500 font-semibold">Complaint not found.</p>}
                    {result && result !== 'not_found' && (
                        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                             <h3 className="text-xl font-bold text-blue-600">Case ID: {result.id}</h3>
                             <p><strong>Title:</strong> {result.title}</p>
                             <p><strong>Description:</strong> {result.description}</p>
                             <p><strong>Submitted by:</strong> {result.submittedBy}</p>
                             <p><strong>Status:</strong> <span className={`font-bold ${result.status === 'Resolved' ? 'text-green-600' : result.status === 'Pending' ? 'text-red-600' : 'text-yellow-600'}`}>{result.status}</span></p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default TrackComplaintView;