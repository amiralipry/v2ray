import React from 'react';

export default function Switch({ checked, onChange, disabled, size = 'md' }) {
  const isSm = size === 'sm';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
        isSm ? 'h-5 w-9' : 'h-6 w-11'
      } ${
        checked
          ? 'bg-indigo-600 shadow-sm shadow-indigo-600/30'
          : 'bg-zinc-800 border border-zinc-700/60'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span
        className={`pointer-events-none inline-block rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
          isSm ? 'h-3.5 w-3.5' : 'h-4 w-4'
        } ${
          checked
            ? isSm ? '-translate-x-4.5' : '-translate-x-5.5'
            : '-translate-x-1'
        }`}
      />
    </button>
  );
}
