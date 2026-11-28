import React, { useState } from 'react';
import { Globe, Plus, Trash2, Search, Check, Copy, Activity, Zap } from 'lucide-react';

export default function DomainsBypassTab({ domains, setDomains }) {
  const [newDomain, setNewDomain] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [copiedDomain, setCopiedDomain] = useState(null);
  const [pingResults, setPingResults] = useState({});
  const [isPingingAll, setIsPingingAll] = useState(false);

  const handleAddDomain = (e) => {
    e.preventDefault();
    const clean = newDomain.trim().toLowerCase().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    if (!clean) return;

    if (!domains.includes(clean)) {
      setDomains([...domains, clean]);
      setNewDomain('');
    }
  };

  const handleRemoveDomain = (domainToRemove) => {
    setDomains(domains.filter((d) => d !== domainToRemove));
  };

  const handleCopy = (domain) => {
    navigator.clipboard.writeText(domain);
    setCopiedDomain(domain);
    setTimeout(() => setCopiedDomain(null), 1500);
  };

  const handleAddPreset = (presetDomains) => {
    const toAdd = presetDomains.filter((d) => !domains.includes(d));
    if (toAdd.length > 0) {
      setDomains([...domains, ...toAdd]);
    }
  };

  const handlePingSingle = async (domain) => {
    if (!window.api?.pingDomain) return;
    setPingResults((prev) => ({
      ...prev,
      [domain]: { loading: true }
    }));
    try {
      const res = await window.api.pingDomain(domain);
      setPingResults((prev) => ({
        ...prev,
        [domain]: { loading: false, latency: res.latency, success: res.success, error: res.error }
      }));
    } catch {
      setPingResults((prev) => ({
        ...prev,
        [domain]: { loading: false, success: false, error: 'Err' }
      }));
    }
  };

  const handlePingAll = async () => {
    if (!window.api?.pingDomain || isPingingAll) return;
    setIsPingingAll(true);
    for (const domain of domains) {
      await handlePingSingle(domain);
    }
    setIsPingingAll(false);
  };

  const filteredDomains = domains.filter((d) =>
    d.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full overflow-hidden p-6 gap-5">
      {/* Top Controls Card */}
      <div className="rounded-2xl bg-[#121215] border border-white/[0.06] p-4 space-y-3.5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-400" />
              <span>دامنه‌های استثنا از پروکسی (Direct)</span>
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              ترافیک به مقصد این دامنه‌ها بدون عبور از تانل و مستقیماً ارسال می‌شود
            </p>
          </div>

          <button
            onClick={handlePingAll}
            disabled={isPingingAll || domains.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs text-zinc-200 border border-white/[0.08] hover:border-indigo-500/40 transition font-medium"
          >
            <Activity className={`w-3.5 h-3.5 ${isPingingAll ? 'animate-pulse text-indigo-400' : 'text-zinc-400'}`} />
            <span>{isPingingAll ? 'در حال پینگ...' : 'تست پینگ همه دامنه‌ها'}</span>
          </button>
        </div>

        {/* Preset quick pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.04]">
          <span className="text-[11px] text-zinc-500 font-medium">پکیج‌های سریع:</span>
          <button
            onClick={() => handleAddPreset(['divar.ir', 'snapp.ir', 'tapsi.ir', 'torob.com', 'digikala.com'])}
            className="text-[10px] px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/[0.06] hover:border-white/[0.12] transition font-medium"
          >
            + خدمات اینترنتی روزمره
          </button>
          <button
            onClick={() => handleAddPreset(['aparat.com', 'telewebion.com', 'filimo.com', 'namava.ir'])}
            className="text-[10px] px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/[0.06] hover:border-white/[0.12] transition font-medium"
          >
            + استریم و دانلود مدیا
          </button>
          <button
            onClick={() => handleAddPreset(['shaparak.ir', '*.bmi.ir', '*.bankmellat.ir', '*.sb24.ir', '*.tejaratbank.ir'])}
            className="text-[10px] px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/[0.06] hover:border-white/[0.12] transition font-medium"
          >
            + درگاه‌های شاپرک و بانک‌ها
          </button>
        </div>

        {/* Input & Search Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-white/[0.04]">
          <form onSubmit={handleAddDomain} className="md:col-span-8 flex gap-2">
            <input
              type="text"
              placeholder="آدرس دامنه جدید (مثال: example.com یا *.bank.ir یا domain:ir)"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              className="flex-1 bg-zinc-900 border border-white/[0.08] rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition font-mono text-left"
              dir="ltr"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shrink-0 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              افزودن
            </button>
          </form>

          <div className="md:col-span-4 relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute right-3.5 top-3" />
            <input
              type="text"
              placeholder="جستجو در دامنه‌ها..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-zinc-900 border border-white/[0.08] rounded-xl pr-9 pl-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition font-mono text-left"
              dir="ltr"
            />
          </div>
        </div>
      </div>

      {/* Domain Cards Grid */}
      <div className="flex-1 bg-[#121215] rounded-2xl border border-white/[0.06] p-4 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs text-zinc-400">
          <span className="font-semibold text-zinc-300">
            دامنه‌های ثبت‌شده ({filteredDomains.length} دامنه)
          </span>
          <span className="text-[11px] text-zinc-500 flex items-center gap-1 font-medium">
            <Zap className="w-3 h-3 text-indigo-400" />
            پشتیبانی از Wildcard و دامنه‌های با فرمت Xray
          </span>
        </div>

        <div className="flex-1 overflow-y-auto mt-3 pr-1">
          {filteredDomains.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-zinc-500 text-xs">
              <span>دامنه‌ای مطابق جستجو یافت نشد.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {filteredDomains.map((domain) => {
                const ping = pingResults[domain];
                return (
                  <div
                    key={domain}
                    className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/50 hover:bg-zinc-900 border border-white/[0.04] hover:border-white/[0.08] transition duration-150"
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                      <span className="text-xs font-mono text-zinc-200 truncate select-all" dir="ltr">
                        {domain}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Latency badge / button */}
                      {ping?.loading ? (
                        <span className="text-[10px] font-mono text-indigo-400 animate-pulse px-1.5 py-0.5 rounded bg-indigo-500/10">
                          ...
                        </span>
                      ) : ping?.success ? (
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                            ping.latency < 50
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : ping.latency < 150
                              ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          }`}
                          title={`تاخیر TCP: ${ping.latency}ms`}
                        >
                          {ping.latency}ms
                        </span>
                      ) : ping?.error ? (
                        <span className="text-[9px] font-mono text-rose-400 px-1 py-0.5 rounded bg-rose-500/10">
                          {ping.error}
                        </span>
                      ) : (
                        <button
                          onClick={() => handlePingSingle(domain)}
                          className="text-[10px] text-zinc-400 hover:text-indigo-300 px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 transition font-mono font-medium"
                          title="تست پینگ"
                        >
                          تست
                        </button>
                      )}

                      {/* Copy */}
                      <button
                        onClick={() => handleCopy(domain)}
                        className="p-1 rounded-lg text-zinc-500 hover:text-zinc-300 transition"
                        title="کپی دامنه"
                      >
                        {copiedDomain === domain ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleRemoveDomain(domain)}
                        className="p-1 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
