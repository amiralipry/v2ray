import React from 'react';
import { ShieldCheck, ShieldAlert, RefreshCw, Settings, Power, Download, Upload, Cpu } from 'lucide-react';

export default function Header({
  v2rayInfo,
  onApply,
  isApplying,
  masterBypass,
  setMasterBypass,
  onOpenSettings,
  onExport,
  onImport
}) {
  return (
    <header className="bg-[#0b0f19]/90 backdrop-blur-xl border-b border-slate-800/80 px-6 py-4 flex items-center justify-between shrink-0 select-none">
      {/* Brand & Title */}
      <div className="flex items-center gap-3.5">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-60 group-hover:opacity-100 transition duration-300"></div>
          <div className="relative w-11 h-11 rounded-2xl bg-[#0e1626] border border-blue-500/30 flex items-center justify-center text-white font-black text-sm shadow-inner">
            <span className="bg-gradient-to-tr from-cyan-400 to-blue-500 bg-clip-text text-transparent">v2B</span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-black tracking-tight text-white flex items-center gap-2">
              v2rayN Bypass Companion
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                PRO 2.0
              </span>
            </h1>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">
            مدیریت هوشمند و پیشرفته استثناسازی ترافیک (Split Tunneling & Direct Routing)
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Core Status Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs shadow-sm">
          {v2rayInfo?.found ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-slate-300 text-[11px] font-medium">
                {v2rayInfo.isRunning ? 'v2rayN متصل' : 'v2rayN آماده'}
              </span>
              {v2rayInfo.isCoreRunning && (
                <span className="text-[9px] font-bold bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">
                  Xray فعال
                </span>
              )}
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-amber-400 text-[11px]">v2rayN شناسایی نشد</span>
            </>
          )}
        </div>

        {/* Master Bypass Switch */}
        <button
          onClick={() => setMasterBypass(!masterBypass)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition shadow-sm ${
            masterBypass
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
          }`}
          title={masterBypass ? 'استثناها فعال هستند' : 'کل استثناها خاموش هستند'}
        >
          <Power className={`w-3.5 h-3.5 ${masterBypass ? 'text-emerald-400' : 'text-slate-500'}`} />
          <span>{masterBypass ? 'بای‌پاس روشن' : 'بای‌پاس خاموش'}</span>
        </button>

        {/* Backup export/import */}
        <div className="hidden sm:flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-0.5">
          <button
            onClick={onExport}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="خروجی و پشتیبان‌گیری فایل JSON"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onImport}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="بازیابی فایل پشتیبان JSON"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Sync & Apply Button */}
        <button
          onClick={onApply}
          disabled={isApplying || !v2rayInfo?.found}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-lg active:scale-95 ${
            isApplying
              ? 'bg-blue-600/50 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/20 border border-blue-400/30'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isApplying ? 'animate-spin' : ''}`} />
          {isApplying ? 'در حال اعمال...' : 'اعمال و همگام‌سازی'}
        </button>

        {/* Settings button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition"
          title="تنظیمات پیشرفته"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
