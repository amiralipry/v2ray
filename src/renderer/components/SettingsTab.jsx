import React, { useState, useEffect } from 'react';
import { Folder, RefreshCw, CheckCircle, AlertTriangle, ExternalLink, Power, Download, Upload, Info, HardDrive, Shield } from 'lucide-react';
import Switch from './common/Switch';

export default function SettingsTab({
  v2rayInfo,
  onRefreshDetection,
  onSetPath,
  onExport,
  onImport
}) {
  const [manualPath, setManualPath] = useState(v2rayInfo?.dir || '');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [openAtLogin, setOpenAtLogin] = useState(false);

  useEffect(() => {
    if (window.api?.getStartupStatus) {
      window.api.getStartupStatus().then(setOpenAtLogin);
    }
  }, []);

  const handleSavePath = async (e) => {
    e.preventDefault();
    if (!manualPath.trim()) return;

    setIsSaving(true);
    setMessage(null);
    try {
      const res = await onSetPath(manualPath.trim());
      if (res.success) {
        setMessage({ type: 'success', text: 'مسیر با موفقیت ذخیره و شناسایی شد.' });
      } else {
        setMessage({ type: 'error', text: 'پوشه معتبر v2rayN در این مسیر یافت نشد.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStartup = async () => {
    if (window.api?.toggleStartup) {
      const next = !openAtLogin;
      const res = await window.api.toggleStartup(next);
      setOpenAtLogin(res);
    }
  };

  const handleLaunchV2rayN = async () => {
    if (window.api?.openV2rayN) {
      await window.api.openV2rayN();
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto p-6 gap-5">
      {/* Status Overview Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#121215] border border-white/[0.06] space-y-1">
          <div className="text-[11px] text-zinc-500 font-medium">وضعیت v2rayN</div>
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${v2rayInfo?.isRunning ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            <span>{v2rayInfo?.isRunning ? 'در حال اجرا' : 'آماده به کار'}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#121215] border border-white/[0.06] space-y-1">
          <div className="text-[11px] text-zinc-500 font-medium">پایگاه داده قوانین</div>
          <div className="text-xs font-bold text-white font-mono flex items-center gap-1.5 truncate">
            <HardDrive className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="truncate">{v2rayInfo?.dbPath ? 'guiNDB.db متصل' : 'یافت نشد'}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#121215] border border-white/[0.06] space-y-1">
          <div className="text-[11px] text-zinc-500 font-medium">کانفیگ هسته</div>
          <div className="text-xs font-bold text-white font-mono flex items-center gap-1.5 truncate">
            <Folder className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="truncate">{v2rayInfo?.configPath ? 'config.json متصل' : 'یافت نشد'}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#121215] border border-white/[0.06] space-y-1">
          <div className="text-[11px] text-zinc-500 font-medium">پردازه Xray Core</div>
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{v2rayInfo?.isCoreRunning ? 'هسته فعال' : 'آماده فعال‌سازی'}</span>
          </div>
        </div>
      </div>

      {/* Guide Info Box */}
      <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 text-xs text-indigo-300 leading-relaxed flex items-start gap-3">
        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-white block mb-0.5">نحوه اعمال و همگام‌سازی در v2rayN:</strong>
          پس از زدن دکمه <strong>«اعمال و ذخیره در v2rayN»</strong>، قوانین بلافاصله در پایگاه داده و فایل کانفیگ نوشته می‌شوند. برای بازنشانی فوری در v2rayN کافیست یک‌بار روی سرور فعال خود کلید <strong>Enter</strong> را بزنید یا در آیکون تسک‌بار گزینه <strong>Restart service</strong> را انتخاب کنید.
        </div>
      </div>

      {/* System Settings & Backup Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Startup Toggle */}
        <div className="p-4 rounded-2xl bg-[#121215] border border-white/[0.06] flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-white">اجرا در استارت‌آپ ویندوز (Startup)</h4>
            <p className="text-[11px] text-zinc-400 mt-0.5 max-w-xs">
              بالا آمدن خودکار برنامه در نوار وظیفه (System Tray) هنگام روشن شدن سیستم
            </p>
          </div>
          <Switch checked={openAtLogin} onChange={handleToggleStartup} />
        </div>

        {/* Backup & Restore */}
        <div className="p-4 rounded-2xl bg-[#121215] border border-white/[0.06] flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-white">پشتیبان‌گیری از تنظیمات (Backup)</h4>
            <p className="text-[11px] text-zinc-400 mt-0.5 max-w-xs">
              ذخیره و بازیابی تمام لیست‌های استثنای شخصی در فایل JSON
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onExport}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/[0.08] text-zinc-300 text-xs flex items-center gap-1.5 font-medium transition"
            >
              <Download className="w-3.5 h-3.5 text-zinc-400" />
              <span>خروجی</span>
            </button>
            <button
              onClick={onImport}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/[0.08] text-zinc-300 text-xs flex items-center gap-1.5 font-medium transition"
            >
              <Upload className="w-3.5 h-3.5 text-zinc-400" />
              <span>بازیابی</span>
            </button>
          </div>
        </div>
      </div>

      {/* Path configuration Card */}
      <div className="p-5 rounded-2xl bg-[#121215] border border-white/[0.06] space-y-4">
        <div>
          <h4 className="text-xs font-bold text-white">مسیر نصب نرم‌افزار v2rayN</h4>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            پوشه اصلی حاوی v2rayN.exe و پوشه‌های guiConfigs و binConfigs
          </p>
        </div>

        <form onSubmit={handleSavePath} className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={manualPath}
              onChange={(e) => setManualPath(e.target.value)}
              placeholder="مثال: C:\Users\YourUser\Downloads\v2rayN"
              className="flex-1 bg-zinc-900 border border-white/[0.08] rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono text-left"
              dir="ltr"
            />
            <button
              type="button"
              onClick={onRefreshDetection}
              className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/[0.08] rounded-xl text-xs flex items-center gap-1.5 transition font-medium"
              title="شناسایی خودکار"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تشخیص</span>
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              {isSaving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </div>

          {message && (
            <div
              className={`text-xs p-3 rounded-xl border ${
                message.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              }`}
            >
              {message.text}
            </div>
          )}
        </form>

        <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
          <button
            type="button"
            onClick={handleLaunchV2rayN}
            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 transition font-medium"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>اجرای نرم‌افزار v2rayN از این مسیر</span>
          </button>
        </div>
      </div>
    </div>
  );
}
