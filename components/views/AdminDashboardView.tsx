
import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, setDoc, deleteDoc, addDoc, serverTimestamp, FirestoreError } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
import { db, BASE_PATH } from '../../services/firebase';
import { Complaint, Announcement, CalendarEvent, CurrentStatus } from '../../types';

interface AdminDashboardViewProps {
    showMessage: (text: string, type: 'success' | 'error' | 'info') => void;
    setIsLoading: (isLoading: boolean) => void;
}

const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ showMessage, setIsLoading }) => {
    // Data states
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
    
    // Form states
    const [announcementTitle, setAnnouncementTitle] = useState('');
    const [announcementDesc, setAnnouncementDesc] = useState('');
    const [eventTitle, setEventTitle] = useState('');
    const [eventDate, setEventDate] = useState('');
    const [eventDesc, setEventDesc] = useState('');
    const [statusForm, setStatusForm] = useState<Partial<CurrentStatus>>({});

    // Realtime listeners
    useEffect(() => {
        const handleError = (error: FirestoreError) => {
            console.error("Firestore listener error in admin dashboard:", error);
            showMessage("Couldn't load live admin data.", "error");
        };

        const unsubComplaints = onSnapshot(collection(db, `${BASE_PATH}/complaints`), snap => {
            setComplaints(snap.docs.map(d => ({ ...d.data(), id: d.id } as Complaint)));
        }, handleError);
        const unsubAnnouncements = onSnapshot(collection(db, `${BASE_PATH}/announcements`), snap => {
            setAnnouncements(snap.docs.map(d => ({ ...d.data(), id: d.id } as Announcement)));
        }, handleError);
        const unsubCalendar = onSnapshot(collection(db, `${BASE_PATH}/calendar_events`), snap => {
            setCalendarEvents(snap.docs.map(d => ({ ...d.data(), id: d.id } as CalendarEvent)));
        }, handleError);
        const unsubStatus = onSnapshot(doc(db, `${BASE_PATH}/current_status/live`), docSnap => {
            if (docSnap.exists()) setStatusForm(docSnap.data());
        }, handleError);

        return () => {
            unsubComplaints();
            unsubAnnouncements();
            unsubCalendar();
            unsubStatus();
        };
    }, [showMessage]);

    const handleUpdate = async (collectionName: string, docId: string, data: object) => {
        setIsLoading(true);
        try {
            await setDoc(doc(db, `${BASE_PATH}/${collectionName}`, docId), data, { merge: true });
            showMessage("Update successful!", "success");
        } catch (e) { showMessage("Update failed.", "error"); } 
        finally { setIsLoading(false); }
    };
    
    const handleDelete = async (collectionName: string, docId: string) => {
        if (!window.confirm("Are you sure you want to delete this item?")) return;
        setIsLoading(true);
        try {
            await deleteDoc(doc(db, `${BASE_PATH}/${collectionName}`, docId));
            showMessage("Item deleted.", "success");
        } catch (e) { showMessage("Deletion failed.", "error"); }
        finally { setIsLoading(false); }
    };
    
    const handleAdd = async (collectionName: string, data: object, clearForm: () => void) => {
        setIsLoading(true);
        try {
            await addDoc(collection(db, `${BASE_PATH}/${collectionName}`), { ...data, timestamp: serverTimestamp() });
            showMessage("Item added successfully.", "success");
            clearForm();
        } catch (e) { showMessage("Failed to add item.", "error"); }
        finally { setIsLoading(false); }
    };

    const renderSection = (title: string, children: React.ReactNode) => (
        <div className="mb-10 p-6 bg-white rounded-xl shadow-lg animate-fade-in-up">{children}</div>
    );

    return (
        <div className="container mx-auto px-4 py-10">
            <h2 className="text-center text-4xl font-bold text-blue-600 mb-10">Admin Dashboard</h2>
            
            {renderSection("Manage Complaints", (
                <>
                    <h3 className="text-2xl font-bold mb-4">Complaints</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="p-3">ID</th><th className="p-3">Title</th><th className="p-3">Status</th><th className="p-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {complaints.map(c => (
                                    <tr key={c.id} className="border-b">
                                        <td className="p-3 font-mono text-sm">{c.id}</td>
                                        <td className="p-3">{c.title}</td>
                                        <td className="p-3">
                                            <select value={c.status} onChange={e => handleUpdate('complaints', c.id, { status: e.target.value })} className="p-2 border rounded bg-white">
                                                <option>Pending</option><option>In Progress</option><option>Resolved</option>
                                            </select>
                                        </td>
                                        <td className="p-3">
                                            <button onClick={() => handleDelete('complaints', c.id)} className="bg-red-500 text-white px-3 py-1 rounded transition-transform duration-200 active:scale-95">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            ))}

            <div className="grid md:grid-cols-2 gap-10">
                {renderSection("Announcements", (
                    <>
                        <h3 className="text-2xl font-bold mb-4">Manage Announcements</h3>
                        <input type="text" placeholder="Title" value={announcementTitle} onChange={e => setAnnouncementTitle(e.target.value)} className="w-full p-2 border rounded mb-2"/>
                        <textarea placeholder="Description" value={announcementDesc} onChange={e => setAnnouncementDesc(e.target.value)} className="w-full p-2 border rounded mb-2" />
                        <button onClick={() => handleAdd('announcements', { title: announcementTitle, description: announcementDesc }, () => { setAnnouncementTitle(''); setAnnouncementDesc(''); })} className="w-full py-2 bg-blue-600 text-white rounded transition-transform duration-200 active:scale-95">Add</button>
                        <hr className="my-4"/>
                        {announcements.map(a => <div key={a.id} className="flex justify-between items-center p-2 border-b"><span>{a.title}</span><button onClick={() => handleDelete('announcements', a.id)} className="text-red-500 font-bold transition-transform duration-200 active:scale-90">X</button></div>)}
                    </>
                ))}
                {renderSection("Calendar", (
                    <>
                        <h3 className="text-2xl font-bold mb-4">Manage Calendar</h3>
                        <input type="text" placeholder="Event Title" value={eventTitle} onChange={e => setEventTitle(e.target.value)} className="w-full p-2 border rounded mb-2"/>
                        <input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} className="w-full p-2 border rounded mb-2"/>
                        <input type="text" placeholder="Details" value={eventDesc} onChange={e => setEventDesc(e.target.value)} className="w-full p-2 border rounded mb-2"/>
                        <button onClick={() => handleAdd('calendar_events', { title: eventTitle, date: eventDate, description: eventDesc }, () => { setEventTitle(''); setEventDate(''); setEventDesc(''); })} className="w-full py-2 bg-blue-600 text-white rounded transition-transform duration-200 active:scale-95">Add Event</button>
                        <hr className="my-4"/>
                        {calendarEvents.map(e => <div key={e.id} className="flex justify-between items-center p-2 border-b"><span>{e.title} ({e.date})</span><button onClick={() => handleDelete('calendar_events', e.id)} className="text-red-500 font-bold transition-transform duration-200 active:scale-90">X</button></div>)}
                    </>
                ))}
            </div>

            {renderSection("Current Status", (
                 <>
                    <h3 className="text-2xl font-bold mb-4">Edit Current Status</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div><label className="font-semibold">Pump Status</label><select value={statusForm.main_pump} onChange={e => setStatusForm({...statusForm, main_pump: e.target.value as 'ON'|'OFF'})} className="w-full p-2 border rounded bg-white"><option>ON</option><option>OFF</option></select></div>
                        <div><label className="font-semibold">Water Tank Level (%)</label><input type="number" value={statusForm.water_tank_level} onChange={e => setStatusForm({...statusForm, water_tank_level: Number(e.target.value)})} className="w-full p-2 border rounded"/></div>
                        <div><label className="font-semibold">Next Supply Time</label><input type="text" value={statusForm.next_supply_time} onChange={e => setStatusForm({...statusForm, next_supply_time: e.target.value})} className="w-full p-2 border rounded"/></div>
                        <div><label className="font-semibold">Water Quality</label><select value={statusForm.water_quality} onChange={e => setStatusForm({...statusForm, water_quality: e.target.value as any})} className="w-full p-2 border rounded bg-white"><option>Safe</option><option>Unsafe</option><option>Testing</option></select></div>
                    </div>
                    <button onClick={() => handleUpdate('current_status', 'live', statusForm)} className="w-full mt-4 py-2 bg-blue-600 text-white rounded transition-transform duration-200 active:scale-95">Update Status</button>
                 </>
            ))}
        </div>
    );
};

export default AdminDashboardView;