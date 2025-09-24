import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  autoComplete?: string; // Corrected to autoComplete
}

const Input: React.FC<InputProps> = ({
  label,
  className = '',
  id,
  autoComplete, // Corrected to autoComplete
  ...props
}) => {
  const inputStyles = 'w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500';

  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={id} className="block text-gray-700 text-sm font-bold mb-2">
          {label}
        </label>
      )}
      <input id={id} className={`${inputStyles} ${className}`} autoComplete={autoComplete} {...props} />
    </div>
  );
};

export default Input;

