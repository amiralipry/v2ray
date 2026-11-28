import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, FolderOpen, RefreshCw, Check, AlertCircle, Gamepad2, Download, Code2, Sparkles } from 'lucide-react';
import Switch from './common/Switch';
import Button from './common/Button';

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

  const handleToggleApp = (exe) => {
    setApps(apps.map((a) => (a.exe === exe ? { ...a, enabled: !a.enabled } : a)));
  };

  const handleRemoveApp = (exe) => {
    setApps(apps.filter((a) => a.exe !== exe));
  };

  const handleAddFromRunning = (item) => {
    if (isAppBypassed(item.exe)) return;
    setApps([...apps, { name: item.name, exe: item.exe, enabled: true }]);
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
    <div className="flex flex-col h-full overflow-hidden p-5 gap-4">
      {/* Top Presets bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#121215] border border-white/[0.07]">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>پکیج‌های پیشنهادی:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => addPresetBundle(GAMING_BUNDLE)}>
            <Gamepad2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>گیمینگ (Steam, Discord)</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => addPresetBundle(DOWNLOAD_BUNDLE)}>
            <Download className="w-3.5 h-3.5 text-blue-400" />
            <span>دانلود و مدیا (IDM, Torrent)</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => addPresetBundle(DEV_BUNDLE)}>
            <Code2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>توسعه‌دهندگان (Git, Docker)</span>
          </Button>
        </div>
      </div>

      {/* Main 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 overflow-hidden">
        {/* Left Column: Configured Bypassed Apps */}
        <div className="lg:col-span-6 flex flex-col rounded-xl bg-[#121215] border border-white/[0.07] p-4 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-white flex items-center gap-2">
                <span>برنامه‌های استثناشده</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                  {apps.filter((a) => a.enabled).length} فعال
                </span>
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                ترافیک این برنامه‌ها مستقیم ارسال شده و پروکسی را دور می‌زند
              </p>
            </div>

            {/* Segmented Filter Control */}
            <div className="flex items-center h-8 bg-[#16161a] border border-white/[0.07] rounded-lg p-0.5 gap-0.5 shrink-0">
              {[
                { key: 'all', label: `همه (${apps.length})` },
                { key: 'active', label: 'فعال' },
                { key: 'inactive', label: 'خاموش' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`h-full px-2.5 rounded-md text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                    activeFilter === tab.key
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Manual Input Form */}
          <form onSubmit={handleAddManual} className="flex items-center gap-2 my-3">
            <input
              type="text"
              placeholder="نام فایل اجرایی (مثلاً: Telegram.exe)"
              value={customExeName}
              onChange={(e) => setCustomExeName(e.target.value)}
              className="flex-1 h-9 bg-[#16161a] border border-white/[0.09] rounded-lg px-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/15 transition font-mono text-left"
              dir="ltr"
            />
            <Button type="submit" variant="primary" size="md">
              <Plus className="w-3.5 h-3.5" />
              <span>افزودن</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon-md"
              onClick={handleBrowseExe}
              title="انتخاب فایل .exe از کامپیوتر"
            >
              <FolderOpen className="w-4 h-4 text-zinc-300" />
            </Button>
          </form>

          {/* List of configured apps */}
          <div className="flex-1 overflow-y-auto space-y-2 pl-1">
            {filteredBypassedApps.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-zinc-500 text-xs">
                <AlertCircle className="w-7 h-7 mb-2 text-zinc-600" />
                <span>برنامه‌ای در این لیست قرار ندارد.</span>
                <span className="text-[11px] text-zinc-600 mt-1">
                  از ستون روبرو برنامه‌های فعال ویندوز را اضافه کنید.
                </span>
              </div>
            ) : (
              filteredBypassedApps.map((app) => (
                <div
                  key={app.exe}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg border transition-all duration-150 ${
                    app.enabled
                      ? 'bg-[#16161a] border-white/[0.07] hover:border-white/[0.14]'
                      : 'bg-zinc-950/40 border-white/[0.03] opacity-55'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800/90 border border-white/[0.07] flex items-center justify-center text-[11px] font-bold text-zinc-300 uppercase shrink-0 font-mono">
                      {app.exe.substring(0, 2)}
                    </div>
                    <div className="truncate">
                      <h4 className="text-xs font-semibold text-zinc-200 truncate">{app.name}</h4>
                      <code className="text-[10px] text-zinc-400 font-mono" dir="ltr">{app.exe}</code>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Switch
                      checked={app.enabled}
                      onChange={() => handleToggleApp(app.exe)}
                      size="sm"
                    />
                    <Button
                      variant="dangerGhost"
                      size="icon-sm"
                      onClick={() => handleRemoveApp(app.exe)}
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Running Windows Processes */}
        <div className="lg:col-span-6 flex flex-col rounded-xl bg-[#121215] border border-white/[0.07] p-4 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-white flex items-center gap-2">
                <span>برنامه‌های در حال اجرا</span>
                <span className="text-[10px] text-zinc-500 font-normal">
                  ({filteredRunning.length} برنامه فعال)
                </span>
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                با یک کلیک برنامه‌ها را به لیست استثنا اضافه کنید
              </p>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={fetchRunning}
              disabled={isLoadingRunning}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRunning ? 'animate-spin' : ''}`} />
              <span>پایش مجدد</span>
            </Button>
          </div>

          {/* Search bar */}
          <div className="relative my-3">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="جستجوی برنامه یا پروسه فعال..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full h-9 bg-[#16161a] border border-white/[0.09] rounded-lg pr-9 pl-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/15 transition"
            />
          </div>

          {/* Running list */}
          <div className="flex-1 overflow-y-auto space-y-2 pl-1">
            {isLoadingRunning ? (
              <div className="flex items-center justify-center h-48 text-zinc-400 text-xs">
                <RefreshCw className="w-4 h-4 animate-spin ml-2 text-indigo-400" />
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
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-[#16161a] hover:bg-[#1a1a20] border border-white/[0.05] hover:border-white/[0.11] transition"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-lg bg-zinc-800/90 border border-white/[0.06] flex items-center justify-center text-[11px] font-bold text-zinc-400 uppercase shrink-0 font-mono">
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

                    <Button
                      variant={bypassed ? 'success' : 'subtle'}
                      size="sm"
                      onClick={() => handleAddFromRunning(proc)}
                      disabled={bypassed}
                      className="w-[96px] disabled:opacity-100"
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
                    </Button>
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
