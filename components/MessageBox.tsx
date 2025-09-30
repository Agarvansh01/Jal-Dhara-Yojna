
import React, { useEffect, useState } from 'react';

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

export default MessageBox;