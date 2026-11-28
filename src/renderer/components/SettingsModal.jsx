import React, { useState, useEffect } from 'react';
import { X, Folder, RefreshCw, CheckCircle, AlertTriangle, ExternalLink, Power, Download, Upload, Info } from 'lucide-react';

export default function SettingsModal({
  isOpen,
  onClose,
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

  if (!isOpen) return null;

  const handleSavePath = async (e) => {
    e.preventDefault();
    if (!manualPath.trim()) return;

    setIsSaving(true);
    setMessage(null);
    try {
      const res = await onSetPath(manualPath.trim());
      if (res.success) {
        setMessage({ type: 'success', text: 'مسیر با موفقیت ذخیره و شناسایی شد.' });
        setTimeout(() => onClose(), 1200);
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
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none">
      <div className="bg-[#0e1422] border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-900/50">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            تنظیمات پیشرفته و پیکربندی v2rayN
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Status summary */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">وضعیت برنامه v2rayN:</span>
              <span className="font-semibold text-slate-200">
                {v2rayInfo?.isRunning ? (
                  <span className="text-emerald-400 flex items-center gap-1 font-bold">
                    <CheckCircle className="w-3.5 h-3.5" />
                    در حال اجرا
                  </span>
                ) : (
                  <span className="text-slate-400">متوقف (آماده به کار)</span>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">پایگاه داده قوانین (SQLite):</span>
              <span className="font-mono text-[11px] text-cyan-400">
                {v2rayInfo?.dbPath ? 'guiNDB.db شناسایی شد' : 'یافت نشد'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">فایل کانفیگ هسته:</span>
              <span className="font-mono text-[11px] text-cyan-400">
                {v2rayInfo?.configPath ? 'binConfigs/config.json متصل' : 'یافت نشد'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">هسته پروکسی (Xray-core):</span>
              <span className="font-semibold">
                {v2rayInfo?.isCoreRunning ? (
                  <span className="text-emerald-400 flex items-center gap-1 font-bold">
                    <CheckCircle className="w-3.5 h-3.5" />
                    فعال
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    غیرفعال
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* Quick Tip Box */}
          <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-900/40 text-[11px] text-blue-300 leading-relaxed flex items-start gap-2.5">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <strong>نحوه اعمال سریع:</strong> پس از زدن دکمه همگام‌سازی، کافیست در پنجره v2rayN یک‌بار روی سرور فعال خود کلید <strong>Enter</strong> را بزنید یا در آیکون تسک‌بار گزینه <strong>Restart service</strong> را انتخاب کنید.
            </div>
          </div>

          {/* Windows Startup Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <div>
              <h4 className="text-xs font-bold text-white">اجرا در استارت‌آپ ویندوز (Startup)</h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                اجرای خودکار نرم‌افزار در سینی سیستم (System Tray) هنگام روشن شدن ویندوز
              </p>
            </div>
            <button
              onClick={handleToggleStartup}
              className={`p-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                openAtLogin
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {openAtLogin ? 'روشن' : 'خاموش'}
            </button>
          </div>

          {/* Backup / Export / Import */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <div>
              <h4 className="text-xs font-bold text-white">پشتیبان‌گیری و انتقال (Backup)</h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                ذخیره و بازیابی تمام لیست‌های استثنای شخصی در قالب فایل JSON
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onExport}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 font-medium transition"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                خروجی
              </button>
              <button
                onClick={onImport}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 font-medium transition"
              >
                <Upload className="w-3.5 h-3.5 text-blue-400" />
                بازیابی
              </button>
            </div>
          </div>

          {/* Form path input */}
          <form onSubmit={handleSavePath} className="space-y-3 pt-2">
            <label className="block text-xs font-bold text-slate-300">
              مسیر دایرکتوری v2rayN در سیستم:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualPath}
                onChange={(e) => setManualPath(e.target.value)}
                placeholder="مثال: C:\Program Files\v2rayN"
                className="flex-1 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono text-left"
                dir="ltr"
              />
              <button
                type="button"
                onClick={onRefreshDetection}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs flex items-center gap-1 transition"
                title="شناسایی خودکار"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                تشخیص
              </button>
            </div>

            {message && (
              <div
                className={`text-xs p-2.5 rounded-xl ${
                  message.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}
              >
                {message.text}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLaunchV2rayN}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition font-medium"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                اجرای نرم‌افزار v2rayN
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs transition"
                >
                  بستن
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl text-xs font-bold transition shadow-md shadow-cyan-500/15"
                >
                  {isSaving ? 'در حال ذخیره...' : 'ذخیره مسیر'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
