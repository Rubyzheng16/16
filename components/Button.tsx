import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  ...props 
}) => {
  const baseStyles = "px-6 py-3 rounded-full font-bold shadow-lg transform transition-all active:scale-95 hover:-translate-y-1";
  
  const variants = {
    primary: "bg-pink-400 hover:bg-pink-500 text-white border-b-4 border-pink-600",
    secondary: "bg-yellow-300 hover:bg-yellow-400 text-yellow-800 border-b-4 border-yellow-500",
    success: "bg-green-400 hover:bg-green-500 text-white border-b-4 border-green-600",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};