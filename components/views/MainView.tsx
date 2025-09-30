import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, FirestoreError, query, orderBy } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
import { db, BASE_PATH } from '../../services/firebase';
import { View, Announcement, CurrentStatus, Complaint, CalendarEvent } from '../../types';

interface MainViewProps {
    onNavigate: (view: View) => void;
    showMessage: (text: string, type: 'success' | 'error' | 'info') => void;
}

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-blue-600">{children}</h2>
        <div className="w-16 h-1 bg-cyan-400 mx-auto mt-2 rounded"></div>
    </div>
);


const MainView: React.FC<MainViewProps> = ({ onNavigate, showMessage }) => {
    const [status, setStatus] = useState<CurrentStatus | null>(null);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [filteredComplaints, setFilteredComplaints] = useState<Complaint[]>([]);
    const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const handleError = (error: FirestoreError) => {
            console.error("Firestore listener error:", error);
            showMessage("Couldn't load live data. Displaying cached content.", "info");
        };

        const statusUnsub = onSnapshot(doc(db, `${BASE_PATH}/current_status/live`), (docSnap) => {
            if (docSnap.exists()) setStatus(docSnap.data() as CurrentStatus);
        }, handleError);
        
        const announcementsQuery = query(collection(db, `${BASE_PATH}/announcements`), orderBy('timestamp', 'desc'));
        const announcementsUnsub = onSnapshot(announcementsQuery, (snapshot) => {
            setAnnouncements(snapshot.docs.map(d => ({ ...d.data(), id: d.id } as Announcement)));
        }, handleError);

        const complaintsUnsub = onSnapshot(collection(db, `${BASE_PATH}/complaints`), (snapshot) => {
            const allComplaints = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as Complaint));
            setComplaints(allComplaints);
            setFilteredComplaints(allComplaints);
        }, handleError);

        const calendarUnsub = onSnapshot(collection(db, `${BASE_PATH}/calendar_events`), (snapshot) => {
            const events = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as CalendarEvent));
            events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            setCalendarEvents(events);
        }, handleError);

        return () => {
            statusUnsub();
            announcementsUnsub();
            complaintsUnsub();
            calendarUnsub();
        };
    }, [showMessage]);

    useEffect(() => {
        // Simple client-side search for immediate feedback.
        const lowercasedTerm = searchTerm.toLowerCase();
        const filtered = complaints.filter(c => 
            c.title.toLowerCase().includes(lowercasedTerm) || 
            c.description.toLowerCase().includes(lowercasedTerm)
        );
        setFilteredComplaints(filtered);
    }, [searchTerm, complaints]);
    
    const formatDate = (dateString: string) => new Date(dateString).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });


    return (
        <div>
            {/* Hero Section */}
            <section className="text-center text-white bg-cover bg-center" style={{ backgroundImage: "url('https://images.pexels.com/photos/1267438/pexels-photo-1267438.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')" }}>
                <div className="bg-black bg-opacity-50 py-20 px-4">
                    <div className="max-w-4xl mx-auto stagger-children-animate">
                        <h2 className="text-4xl md:text-5xl font-bold mb-4">Water Supply & Maintenance System</h2>
                        <p className="text-lg md:text-xl mb-6">Reliable Water. Better Service. For Every Household.</p>
                        <div>
                            <button onClick={() => onNavigate(View.ReportComplaint)} className="py-3 px-6 bg-cyan-400 rounded-lg font-semibold mx-2 hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 active:scale-95">Report Complaint</button>
                            <button onClick={() => onNavigate(View.TrackComplaint)} className="py-3 px-6 bg-cyan-400 rounded-lg font-semibold mx-2 hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 active:scale-95">Track Complaint</button>
                        </div>
                    </div>
                    {announcements.length > 0 && (
                        <div className="bg-black/70 p-2.5 overflow-hidden whitespace-nowrap mt-12 rounded-lg max-w-4xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.4s', opacity: 0 }}>
                           <p className="ticker text-white font-bold m-0">{announcements.slice(0, 2).map(a => `⚠️ ${a.title} – ${a.description}`).join(' | ')}</p>
                        </div>
                    )}
                </div>
            </section>

            <div className="container mx-auto px-4">
                 {/* Current Status Section */}
                <section className="py-16">
                    <SectionTitle>Current Status</SectionTitle>
                    <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
                        <div className="bg-white p-5 rounded-xl shadow-lg text-center transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl"><h3>Main Pump</h3><p className="font-bold text-lg text-green-500">{status?.main_pump || 'N/A'}</p></div>
                        <div className="bg-white p-5 rounded-xl shadow-lg text-center transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl"><h3>Water Tank Level</h3><p className="font-bold text-lg text-yellow-500">{status?.water_tank_level || 'N/A'}%</p></div>
                        <div className="bg-white p-5 rounded-xl shadow-lg text-center transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl"><h3>Next Supply</h3><p className="font-bold text-lg text-red-500">{status?.next_supply_time || 'N/A'}</p></div>
                        <div className="bg-white p-5 rounded-xl shadow-lg text-center transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl"><h3>Water Quality</h3><p className="font-bold text-lg text-green-500">{status?.water_quality || 'N/A'}</p></div>
                    </div>
                </section>
                
                {/* Recent Cases Section */}
                <section id="recentComplaintsSection" className="py-16">
                    <SectionTitle>Recent Cases</SectionTitle>
                    <div className="max-w-2xl mx-auto mb-6">
                        <input 
                            type="text" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search by title, description..."
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-400 transition-shadow"
                        />
                    </div>
                    <div className="max-w-2xl mx-auto space-y-4 animate-fade-in-up" style={{ opacity: 0 }}>
                        {filteredComplaints.length > 0 ? filteredComplaints.map(c => (
                            <div key={c.id} className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-600 transition-transform duration-300 hover:scale-[1.02]">
                                <h4 className="font-bold text-blue-600">Case ID: {c.id}</h4>
                                <p><strong>Title:</strong> {c.title}</p>
                                <p><strong>Description:</strong> {c.description}</p>
                                <p><strong>Submitted by:</strong> {c.submittedBy || 'Unknown'}</p>
                                <p><strong>Status:</strong> <span className={`font-bold ${c.status === 'Resolved' ? 'text-green-600' : c.status === 'Pending' ? 'text-red-600' : 'text-yellow-600'}`}>{c.status}</span></p>
                            </div>
                        )) : <p className="text-center">No complaints found.</p>}
                    </div>
                </section>
                
                 {/* Key Services Section */}
                <section id="services" className="py-16">
                     <SectionTitle>Key Services</SectionTitle>
                     <div className="grid gap-8 grid-cols-1 md:grid-cols-3 max-w-5xl mx-auto">
                        <div className="bg-white p-6 rounded-xl shadow-lg text-center transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl flex flex-col items-center">
                            <div className="bg-red-100 p-4 rounded-full mb-4">
                               <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='%23dc2626' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M13 17h8M13 21h8M13 13h8M3 21h3v-7a4 4 0 014-4h2M3 10V3H2v7z'/%3E%3C/svg%3E" alt="Report Fault Icon" />
                            </div>
                            <h3 className="font-bold text-xl mb-2">Report a Fault</h3><p>Leak or no supply? Report it.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-lg text-center transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl flex flex-col items-center">
                            <div className="bg-yellow-100 p-4 rounded-full mb-4">
                                <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='%23f59e0b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z'/%3E%3C/svg%3E" alt="Maintenance Icon" />
                            </div>
                            <h3 className="font-bold text-xl mb-2">Maintenance</h3><p>Check ongoing repair work.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-lg text-center transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl flex flex-col items-center">
                            <div className="bg-blue-100 p-4 rounded-full mb-4">
                                <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='%232563eb' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z'/%3E%3Cpath d='M14 2v6h6M16 13H8M16 17H8M10 9H8'/%3E%3C/svg%3E" alt="Reports Icon" />
                            </div>
                            <h3 className="font-bold text-xl mb-2">Reports</h3><p>View supply & repair reports.</p>
                        </div>
                    </div>
                </section>

                {/* Calendar & Announcements */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 py-16">
                    <section id="calendar" className="animate-fade-in-up" style={{ opacity: 0 }}>
                        <SectionTitle>Community Calendar</SectionTitle>
                        <ul className="space-y-3">
                            {calendarEvents.length > 0 ? calendarEvents.map(e => (
                                <li key={e.id} className="bg-white p-4 rounded-lg shadow-md border-l-4 border-cyan-400 transition-transform duration-300 hover:translate-x-2"><strong>{formatDate(e.date)} – {e.title}:</strong> {e.description}</li>
                            )) : <li className="bg-white p-4 rounded-lg shadow-md text-center">No community events scheduled.</li>}
                        </ul>
                    </section>
                    <section id="announcements" className="animate-fade-in-up" style={{ opacity: 0, animationDelay: '0.2s' }}>
                        <SectionTitle>Important Announcements</SectionTitle>
                        <div className="space-y-4">
                            {announcements.length > 0 ? announcements.map(a => (
                                <div key={a.id} className="bg-white p-5 rounded-xl shadow-lg text-center transition-transform duration-300 hover:-translate-y-1">
                                    <h3 className="font-bold text-lg">{a.title}</h3>
                                    <p>{a.description}</p>
                                </div>
                            )) : <p className="text-center bg-white p-5 rounded-xl shadow-lg">No announcements right now.</p>}
                        </div>
                    </section>
                </div>

            </div>
        </div>
    );
};

export default MainView;