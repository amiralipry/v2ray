import React from 'react';
import { RefreshCw, Download, Upload, CheckCircle2, AlertCircle, Info } from 'lucide-react';

export default function TopBar({
  title,
  subtitle,
  onApply,
  isApplying,
  v2rayInfo,
  onExport,
  onImport
}) {
  return (
    <header className="h-16 bg-[#111114] border-b border-white/[0.08] px-6 flex items-center justify-between shrink-0 select-none">
      <div>
        <h2 className="text-sm font-bold text-white tracking-tight">{title}</h2>
        <p className="text-[11px] text-zinc-400 mt-0.5">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Backup buttons */}
        <div className="hidden sm:flex items-center bg-zinc-900 border border-white/[0.08] rounded-xl p-0.5">
          <button
            onClick={onExport}
            className="px-2.5 py-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition text-[11px] flex items-center gap-1.5 font-medium"
            title="خروجی فایل پشتیبان"
          >
            <Download className="w-3 h-3 text-zinc-400" />
            <span>پشتیبان</span>
          </button>
          <button
            onClick={onImport}
            className="px-2.5 py-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition text-[11px] flex items-center gap-1.5 font-medium"
            title="بازیابی فایل پشتیبان"
          >
            <Upload className="w-3 h-3 text-zinc-400" />
            <span>بازیابی</span>
          </button>
        </div>

        {/* Sync & Apply Button */}
        <button
          onClick={onApply}
          disabled={isApplying || !v2rayInfo?.found}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all duration-150 shadow-md ${
            isApplying
              ? 'bg-indigo-600/50 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/20 active:scale-98'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isApplying ? 'animate-spin' : ''}`} />
          <span>{isApplying ? 'در حال اعمال...' : 'اعمال و ذخیره در v2rayN'}</span>
        </button>
      </div>
    </header>
  );
}
