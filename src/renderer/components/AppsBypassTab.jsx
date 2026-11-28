import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, FolderOpen, RefreshCw, Check, AlertCircle, Gamepad2, Download, Code2, Sparkles, Filter } from 'lucide-react';
import Switch from './common/Switch';

export default function AppsBypassTab({ apps, setApps }) {
  const [runningApps, setRunningApps] = useState([]);
  const [isLoadingRunning, setIsLoadingRunning] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [customExeName, setCustomExeName] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'active', 'inactive'

  useEffect(() => {
    fetchRunning();
  }, []);

  const fetchRunning = async () => {
    if (window.api?.getRunningProcesses) {
      setIsLoadingRunning(true);
      try {
        const list = await window.api.getRunningProcesses();
        setRunningApps(list);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingRunning(false);
      }
    }
  };

  const isAppBypassed = (exe) => {
    return apps.some((a) => a.exe.toLowerCase() === exe.toLowerCase());
  };

  const handleToggleApp = (index) => {
    const updated = [...apps];
    updated[index].enabled = !updated[index].enabled;
    setApps(updated);
  };

  const handleRemoveApp = (index) => {
    const updated = apps.filter((_, i) => i !== index);
    setApps(updated);
  };

  const handleAddFromRunning = (item) => {
    if (isAppBypassed(item.exe)) return;
    const newApp = {
      name: item.name,
      exe: item.exe,
      enabled: true
    };
    setApps([...apps, newApp]);
  };

  const handleAddManual = (e) => {
    e.preventDefault();
    if (!customExeName.trim()) return;
    let exe = customExeName.trim();
    if (!exe.toLowerCase().endsWith('.exe')) {
      exe += '.exe';
    }
    if (isAppBypassed(exe)) return;

    setApps([
      ...apps,
      {
        name: exe.replace('.exe', ''),
        exe: exe,
        enabled: true
      }
    ]);
    setCustomExeName('');
  };

  const handleBrowseExe = async () => {
    if (window.api?.browseForExe) {
      const file = await window.api.browseForExe();
      if (file && !isAppBypassed(file.exe)) {
        setApps([
          ...apps,
          {
            name: file.name,
            exe: file.exe,
            enabled: true
          }
        ]);
      }
    }
  };

  const addPresetBundle = (bundleApps) => {
    const newApps = [...apps];
    for (const b of bundleApps) {
      if (!newApps.some((a) => a.exe.toLowerCase() === b.exe.toLowerCase())) {
        newApps.push({ name: b.name, exe: b.exe, enabled: true });
      }
    }
    setApps(newApps);
  };

  const GAMING_BUNDLE = [
    { name: 'Steam Client', exe: 'steam.exe' },
    { name: 'Discord', exe: 'Discord.exe' },
    { name: 'Epic Games Launcher', exe: 'EpicGamesLauncher.exe' },
    { name: 'Riot Client', exe: 'RiotClientServices.exe' },
    { name: 'Battle.net', exe: 'Battle.net.exe' }
  ];

  const DOWNLOAD_BUNDLE = [
    { name: 'Internet Download Manager', exe: 'IDMan.exe' },
    { name: 'qBittorrent', exe: 'qbittorrent.exe' },
    { name: 'Telegram Messenger', exe: 'Telegram.exe' },
    { name: 'Spotify Music', exe: 'Spotify.exe' }
  ];

  const DEV_BUNDLE = [
    { name: 'Git for Windows', exe: 'git.exe' },
    { name: 'Docker Desktop', exe: 'Docker Desktop.exe' },
    { name: 'VS Code', exe: 'Code.exe' },
    { name: 'AnyDesk Remote', exe: 'AnyDesk.exe' },
    { name: 'Node.js Runtime', exe: 'node.exe' }
  ];

  const filteredBypassedApps = apps.filter((app) => {
    if (activeFilter === 'active') return app.enabled;
    if (activeFilter === 'inactive') return !app.enabled;
    return true;
  });

  const filteredRunning = runningApps.filter(
    (app) =>
      app.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      app.exe.toLowerCase().includes(searchFilter.toLowerCase()) ||
      (app.company && app.company.toLowerCase().includes(searchFilter.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full overflow-hidden p-6 gap-5">
      {/* Top Presets bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#121215] border border-white/[0.06]">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>افزودن سریع پکیج‌های پیشنهادی:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => addPresetBundle(GAMING_BUNDLE)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/[0.06] hover:border-indigo-500/40 text-xs text-zinc-200 transition font-medium"
          >
            <Gamepad2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>گیمینگ (Steam, Discord, Riot)</span>
          </button>
          <button
            onClick={() => addPresetBundle(DOWNLOAD_BUNDLE)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/[0.06] hover:border-indigo-500/40 text-xs text-zinc-200 transition font-medium"
          >
            <Download className="w-3.5 h-3.5 text-blue-400" />
            <span>دانلود و مدیا (IDM, Torrent, Telegram)</span>
          </button>
          <button
            onClick={() => addPresetBundle(DEV_BUNDLE)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/[0.06] hover:border-indigo-500/40 text-xs text-zinc-200 transition font-medium"
          >
            <Code2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>توسعه‌دهندگان (Git, Docker, VSCode)</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 overflow-hidden">
        {/* Left Column: Configured Bypassed Apps */}
        <div className="lg:col-span-6 flex flex-col rounded-2xl bg-[#121215] border border-white/[0.06] p-4 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <div>
              <h3 className="text-xs font-bold text-white flex items-center gap-2">
                برنامه‌های استثناشده
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                  {apps.filter((a) => a.enabled).length} فعال
                </span>
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                ترافیک این برنامه‌ها مستقیم ارسال شده و پروکسی را دور می‌زند
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center bg-zinc-900 border border-white/[0.06] rounded-xl p-0.5 text-[10px]">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-2 py-1 rounded-lg font-medium transition ${
                  activeFilter === 'all' ? 'bg-indigo-600 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                همه ({apps.length})
              </button>
              <button
                onClick={() => setActiveFilter('active')}
                className={`px-2 py-1 rounded-lg font-medium transition ${
                  activeFilter === 'active' ? 'bg-indigo-600 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                فعال
              </button>
              <button
                onClick={() => setActiveFilter('inactive')}
                className={`px-2 py-1 rounded-lg font-medium transition ${
                  activeFilter === 'inactive' ? 'bg-indigo-600 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                خاموش
              </button>
            </div>
          </div>

          {/* Manual Input Form */}
          <form onSubmit={handleAddManual} className="flex gap-2 my-3">
            <input
              type="text"
              placeholder="نام فایل اجرایی (مثلاً: Telegram.exe)"
              value={customExeName}
              onChange={(e) => setCustomExeName(e.target.value)}
              className="flex-1 bg-zinc-900 border border-white/[0.08] rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition font-mono text-left"
              dir="ltr"
            />
            <button
              type="submit"
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              افزودن
            </button>
            <button
              type="button"
              onClick={handleBrowseExe}
              className="p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl border border-white/[0.08] transition"
              title="انتخاب فایل .exe از کامپیوتر"
            >
              <FolderOpen className="w-4 h-4" />
            </button>
          </form>

          {/* List of configured apps */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredBypassedApps.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-zinc-500 text-xs">
                <AlertCircle className="w-7 h-7 mb-2 text-zinc-600" />
                <span>برنامه‌ای در این لیست قرار ندارد.</span>
                <span className="text-[11px] text-zinc-600 mt-1">
                  از ستون روبرو برنامه‌های فعال ویندوز را اضافه کنید.
                </span>
              </div>
            ) : (
              filteredBypassedApps.map((app, index) => (
                <div
                  key={app.exe}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-150 ${
                    app.enabled
                      ? 'bg-zinc-900/70 border-white/[0.06] hover:border-white/[0.12]'
                      : 'bg-zinc-950/40 border-transparent opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-white/[0.06] flex items-center justify-center text-xs font-bold text-zinc-300 uppercase shrink-0 font-mono">
                      {app.exe.substring(0, 2)}
                    </div>
                    <div className="truncate">
                      <h4 className="text-xs font-semibold text-zinc-200 truncate">{app.name}</h4>
                      <code className="text-[10px] text-zinc-400 font-mono" dir="ltr">{app.exe}</code>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Switch
                      checked={app.enabled}
                      onChange={() => handleToggleApp(index)}
                      size="sm"
                    />
                    <button
                      onClick={() => handleRemoveApp(index)}
                      className="p-1 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Running Windows Processes */}
        <div className="lg:col-span-6 flex flex-col rounded-2xl bg-[#121215] border border-white/[0.06] p-4 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <div>
              <h3 className="text-xs font-bold text-white flex items-center gap-2">
                برنامه‌های در حال اجرا
                <span className="text-[10px] text-zinc-500 font-normal">
                  ({filteredRunning.length} برنامه فعال)
                </span>
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                با یک کلیک برنامه‌ها را به لیست استثنا اضافه کنید
              </p>
            </div>

            <button
              onClick={fetchRunning}
              disabled={isLoadingRunning}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/[0.08] text-xs text-zinc-300 transition font-medium"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRunning ? 'animate-spin' : ''}`} />
              <span>پایش مجدد</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative my-3">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute right-3.5 top-3" />
            <input
              type="text"
              placeholder="جستجوی برنامه یا پروسه فعال..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-zinc-900 border border-white/[0.08] rounded-xl pr-9 pl-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          {/* Running list */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {isLoadingRunning ? (
              <div className="flex items-center justify-center h-48 text-zinc-400 text-xs">
                <RefreshCw className="w-5 h-5 animate-spin mr-2 text-indigo-400" />
                در حال استخراج برنامه‌های فعال...
              </div>
            ) : filteredRunning.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-zinc-500 text-xs">
                برنامه‌ای مطابق جستجو یافت نشد.
              </div>
            ) : (
              filteredRunning.map((proc) => {
                const bypassed = isAppBypassed(proc.exe);
                return (
                  <div
                    key={proc.exe}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900/50 hover:bg-zinc-900 border border-white/[0.04] hover:border-white/[0.08] transition"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400 uppercase shrink-0 font-mono">
                        {proc.name.substring(0, 2)}
                      </div>
                      <div className="truncate">
                        <h4 className="text-xs font-semibold text-zinc-200 truncate">{proc.name}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                          <code className="text-zinc-400 font-mono" dir="ltr">{proc.exe}</code>
                          {proc.company && proc.company !== 'Unknown' && (
                            <span className="truncate">• {proc.company}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAddFromRunning(proc)}
                      disabled={bypassed}
                      className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                        bypassed
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default'
                          : 'bg-indigo-600/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30'
                      }`}
                    >
                      {bypassed ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>اضافه شده</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>افزودن</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
