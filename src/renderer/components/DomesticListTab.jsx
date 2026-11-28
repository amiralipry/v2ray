import React, { useState, useEffect } from 'react';
import { Shield, CloudDownload, Power, CheckCircle2, Search, Zap, Check } from 'lucide-react';
import Switch from './common/Switch';

export default function DomesticListTab({ domesticEnabled, setDomesticEnabled }) {
  const [services, setServices] = useState([]);
  const [activeCategory, setActiveCategory] = useState('همه');
  const [searchFilter, setSearchFilter] = useState('');
  const [isUpdatingOnline, setIsUpdatingOnline] = useState(false);
  const [onlineResult, setOnlineResult] = useState(null);
  const [pingResults, setPingResults] = useState({});

  useEffect(() => {
    if (window.api?.getDefaultDomesticServices) {
      window.api.getDefaultDomesticServices().then((res) => {
        setServices(res);
      });
    }
  }, []);

  const categories = ['همه', 'بانکی', 'دولتی', 'خدماتی', 'فروشگاهی', 'رسانه و دانلود', 'نرم‌افزار'];

  const handlePing = async (domain) => {
    if (!window.api?.pingDomain) return;
    setPingResults((prev) => ({ ...prev, [domain]: { loading: true } }));
    try {
      const res = await window.api.pingDomain(domain);
      setPingResults((prev) => ({ ...prev, [domain]: { loading: false, latency: res.latency, success: res.success } }));
    } catch {
      setPingResults((prev) => ({ ...prev, [domain]: { loading: false, success: false } }));
    }
  };

  const filteredServices = services.filter((s) => {
    const matchCat = activeCategory === 'همه' || s.category === activeCategory;
    const matchSearch =
      s.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.domain.toLowerCase().includes(searchFilter.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleUpdateFromGithub = async () => {
    if (window.api?.fetchOnlineDomesticList) {
      setIsUpdatingOnline(true);
      setOnlineResult(null);
      try {
        const res = await window.api.fetchOnlineDomesticList();
        if (res.success) {
          setOnlineResult({ success: true, count: res.count });
        } else {
          setOnlineResult({ success: false, error: res.error });
        }
      } catch (err) {
        setOnlineResult({ success: false, error: err.message });
      } finally {
        setIsUpdatingOnline(false);
      }
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden p-6 gap-5">
      {/* Top Banner Card with Switch */}
      <div className="p-4 rounded-2xl bg-[#121215] border border-white/[0.06] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-white">
                بای‌پاس هوشمند سرویس‌ها و بانک‌های ایرانی
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                شاپرک و پسوند .IR
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5 max-w-xl">
              تراکنش‌های درگاه پرداخت، برنامه‌های بانکی و سامانه‌های دولتی مستقیماً ارسال می‌شوند تا در پرداخت و ورود مشکلی رخ ندهد.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-zinc-900 border border-white/[0.06] px-3.5 py-2 rounded-xl">
          <span className="text-xs text-zinc-300 font-medium">
            {domesticEnabled ? 'سرویس فعال است' : 'سرویس خاموش است'}
          </span>
          <Switch checked={domesticEnabled} onChange={setDomesticEnabled} size="sm" />
        </div>
      </div>

      {/* Category filters & Search Bar */}
      <div className="p-3.5 rounded-2xl bg-[#121215] border border-white/[0.06] flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                activeCategory === cat
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-white/[0.04]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search & GitHub Sync */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-2.5" />
            <input
              type="text"
              placeholder="جستجو در سرویس‌ها..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-zinc-900 border border-white/[0.08] rounded-xl pr-8 pl-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          {onlineResult?.success && (
            <span className="text-[10px] text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 shrink-0 font-medium">
              <Check className="w-3 h-3" />
              {onlineResult.count} همگام شد
            </span>
          )}

          <button
            onClick={handleUpdateFromGithub}
            disabled={isUpdatingOnline}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/[0.08] text-xs text-zinc-300 transition font-medium hover:border-indigo-500/40 shrink-0"
          >
            <CloudDownload className={`w-3.5 h-3.5 text-indigo-400 ${isUpdatingOnline ? 'animate-bounce' : ''}`} />
            <span>{isUpdatingOnline ? 'دریافت...' : 'همگام‌سازی از گیت‌هاب'}</span>
          </button>
        </div>
      </div>

      {/* Services Grid */}
      <div className="flex-1 bg-[#121215] rounded-2xl border border-white/[0.06] p-4 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs text-zinc-400">
          <span className="font-semibold text-zinc-300">سرویس‌های شاخص ایران ({filteredServices.length} سرویس)</span>
          <span className="text-emerald-400 text-[11px] font-medium flex items-center gap-1">
            <Zap className="w-3 h-3" />
            اتصال بدون عبور از پروکسی (Direct)
          </span>
        </div>

        <div className="flex-1 overflow-y-auto mt-3 pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredServices.map((svc) => {
              const ping = pingResults[svc.domain];
              return (
                <div
                  key={svc.domain}
                  className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/50 hover:bg-zinc-900 border border-white/[0.04] hover:border-white/[0.08] transition duration-150"
                >
                  <div className="overflow-hidden">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold text-zinc-200 truncate">{svc.name}</h4>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 shrink-0 font-medium">
                        {svc.category}
                      </span>
                    </div>
                    <code className="text-[11px] text-zinc-400 font-mono mt-1 block truncate" dir="ltr">
                      {svc.domain}
                    </code>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {ping?.loading ? (
                      <span className="text-[10px] text-indigo-400 animate-pulse font-mono">...</span>
                    ) : ping?.success ? (
                      <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {ping.latency}ms
                      </span>
                    ) : (
                      <button
                        onClick={() => handlePing(svc.domain)}
                        className="text-[10px] text-zinc-400 hover:text-indigo-300 bg-zinc-800 hover:bg-zinc-700 px-2 py-0.5 rounded transition font-mono font-medium"
                        title="تست پینگ"
                      >
                        پینگ
                      </button>
                    )}
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
