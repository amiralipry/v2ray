import React from 'react';

const VARIANTS = {
  primary:
    'bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-400/25 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,0,0,0.4)]',
  secondary:
    'bg-[#18181c] hover:bg-[#222228] text-zinc-200 hover:text-white border border-white/[0.09] hover:border-white/[0.16] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]',
  subtle:
    'bg-indigo-500/12 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/25 hover:border-indigo-500',
  success:
    'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  ghost:
    'bg-transparent hover:bg-white/[0.06] text-zinc-400 hover:text-zinc-100 border border-transparent',
  dangerGhost:
    'bg-transparent hover:bg-rose-500/12 text-zinc-500 hover:text-rose-400 border border-transparent hover:border-rose-500/20'
};

const SIZES = {
  xs: 'h-7 px-2.5 text-[11px] rounded-md gap-1.5',
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-9 px-4 text-xs rounded-lg gap-2',
  'icon-sm': 'w-8 h-8 p-0 rounded-lg',
  'icon-md': 'w-9 h-9 p-0 rounded-lg'
};

export default function Button({
  variant = 'secondary',
  size = 'sm',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center font-medium whitespace-nowrap select-none transition-all duration-150 shrink-0 cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ${VARIANTS[variant] || VARIANTS.secondary} ${SIZES[size] || SIZES.sm} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
