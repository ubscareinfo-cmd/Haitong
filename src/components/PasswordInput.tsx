import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  minLength?: number;
  maxLength?: number;
  autoComplete?: string;
  className?: string;
  toggleShowLabel?: string;
  toggleHideLabel?: string;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  value,
  onChange,
  placeholder,
  required,
  disabled,
  minLength,
  maxLength,
  autoComplete,
  className = 'w-full px-3.5 py-2.5 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none pr-10 bg-white disabled:bg-[#EAF2FA]/60',
  toggleShowLabel = 'Show password',
  toggleHideLabel = 'Hide password',
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        required={required}
        disabled={disabled}
        minLength={minLength}
        maxLength={maxLength}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={className}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? toggleHideLabel : toggleShowLabel}
        title={visible ? toggleHideLabel : toggleShowLabel}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#0B5CAD]/70 hover:text-[#0B5CAD] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
};
