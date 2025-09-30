import { Timestamp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';

export enum View {
    Main = 'main',
    Login = 'login',
    Signup = 'signup',
    AdminLogin = 'adminLogin',
    ReportComplaint = 'reportComplaint',
    TrackComplaint = 'trackComplaint',
    AdminDashboard = 'adminDashboard',
}

export interface UserProfile {
    uid: string;
    name: string;
    email: string;
    role: 'villager' | 'admin';
}

export interface Complaint {
    id: string;
    userId: string;
    title: string;
    description: string;
    tag: string;
    location: string;
    status: 'Pending' | 'In Progress' | 'Resolved';
    submittedBy: string;
    timestamp: Timestamp;
}

export interface Announcement {
    id: string;
    title: string;
    description: string;
    timestamp: Timestamp;
}

export interface CalendarEvent {
    id: string;
    title: string;
    date: string;
    description: string;
    timestamp: Timestamp;
}

export interface CurrentStatus {
    main_pump: 'ON' | 'OFF';
    water_tank_level: number;
    next_supply_time: string;
    water_quality: 'Safe' | 'Unsafe' | 'Testing';
}
