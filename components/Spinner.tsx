
import React from 'react';

interface SpinnerProps {
    show: boolean;
}

const Spinner: React.FC<SpinnerProps> = ({ show }) => {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-white bg-opacity-75 flex justify-center items-center z-[1000]">
             <div className="w-10 h-10 border-[5px] border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
    );
};

export default Spinner;