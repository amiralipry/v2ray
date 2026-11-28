import React, { useState } from 'react';
import { Globe, Plus, Trash2, Search, Check, Copy, Activity, Zap } from 'lucide-react';
import Button from './common/Button';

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
    <div className="flex flex-col h-full overflow-hidden p-5 gap-4">
      {/* Top Controls Card */}
      <div className="rounded-xl bg-[#121215] border border-white/[0.07] p-4 space-y-3.5">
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

          <Button
            variant="secondary"
            size="sm"
            onClick={handlePingAll}
            disabled={isPingingAll || domains.length === 0}
            className="min-w-[164px]"
          >
            <Activity className={`w-3.5 h-3.5 ${isPingingAll ? 'animate-pulse text-indigo-400' : 'text-zinc-400'}`} />
            <span>{isPingingAll ? 'در حال پینگ...' : 'تست پینگ همه دامنه‌ها'}</span>
          </Button>
        </div>

        {/* Preset quick pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-white/[0.05]">
          <span className="text-[11px] text-zinc-500 font-medium">پکیج‌های سریع:</span>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => handleAddPreset(['divar.ir', 'snapp.ir', 'tapsi.ir', 'torob.com', 'digikala.com'])}
          >
            + خدمات اینترنتی روزمره
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => handleAddPreset(['aparat.com', 'telewebion.com', 'filimo.com', 'namava.ir'])}
          >
            + استریم و دانلود مدیا
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => handleAddPreset(['shaparak.ir', '*.bmi.ir', '*.bankmellat.ir', '*.sb24.ir', '*.tejaratbank.ir'])}
          >
            + درگاه‌های شاپرک و بانک‌ها
          </Button>
        </div>

        {/* Input & Search Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-2.5 border-t border-white/[0.05]">
          <form onSubmit={handleAddDomain} className="md:col-span-8 flex items-center gap-2">
            <input
              type="text"
              placeholder="آدرس دامنه جدید (مثال: example.com یا *.bank.ir یا domain:ir)"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              className="flex-1 h-9 bg-[#16161a] border border-white/[0.09] rounded-lg px-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/15 transition font-mono text-left"
              dir="ltr"
            />
            <Button type="submit" variant="primary" size="md">
              <Plus className="w-3.5 h-3.5" />
              <span>افزودن</span>
            </Button>
          </form>

          <div className="md:col-span-4 relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="جستجو در دامنه‌ها..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full h-9 bg-[#16161a] border border-white/[0.09] rounded-lg pr-9 pl-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/15 transition font-mono text-left"
              dir="ltr"
            />
          </div>
        </div>
      </div>

      {/* Domain Cards Grid */}
      <div className="flex-1 bg-[#121215] rounded-xl border border-white/[0.07] p-4 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs text-zinc-400">
          <span className="font-semibold text-zinc-300">
            دامنه‌های ثبت‌شده ({filteredDomains.length} دامنه)
          </span>
          <span className="text-[11px] text-zinc-500 flex items-center gap-1.5 font-medium">
            <Zap className="w-3 h-3 text-indigo-400" />
            پشتیبانی از Wildcard و دامنه‌های با فرمت Xray
          </span>
        </div>

        <div className="flex-1 overflow-y-auto mt-3 pl-1">
          {filteredDomains.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-zinc-500 text-xs">
              <span>دامنه‌ای مطابق جستجو یافت نشد.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredDomains.map((domain) => {
                const ping = pingResults[domain];
                return (
                  <div
                    key={domain}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-[#16161a] hover:bg-[#1a1a20] border border-white/[0.05] hover:border-white/[0.11] transition duration-150"
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                      <span className="text-xs font-mono text-zinc-200 truncate select-all" dir="ltr">
                        {domain}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {/* Fixed-width Latency badge / Ping button */}
                      {ping?.loading ? (
                        <span className="inline-flex items-center justify-center w-[58px] h-7 text-[10px] font-mono text-indigo-400 animate-pulse rounded-md bg-indigo-500/10 border border-indigo-500/20">
                          ...
                        </span>
                      ) : ping?.success ? (
                        <button
                          onClick={() => handlePingSingle(domain)}
                          className={`inline-flex items-center justify-center w-[58px] h-7 text-[10px] font-mono font-bold rounded-md border cursor-pointer transition ${
                            ping.latency < 50
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                              : ping.latency < 150
                              ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20 hover:bg-yellow-500/20'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20'
                          }`}
                          title={`تاخیر TCP: ${ping.latency}ms (کلیک برای تست مجدد)`}
                        >
                          {ping.latency}ms
                        </button>
                      ) : ping?.error ? (
                        <button
                          onClick={() => handlePingSingle(domain)}
                          className="inline-flex items-center justify-center w-[58px] h-7 text-[10px] font-mono text-rose-400 rounded-md bg-rose-500/10 border border-rose-500/20 cursor-pointer hover:bg-rose-500/20 transition"
                          title="تست مجدد"
                        >
                          {ping.error}
                        </button>
                      ) : (
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => handlePingSingle(domain)}
                          className="w-[58px] font-mono"
                          title="تست پینگ"
                        >
                          تست
                        </Button>
                      )}

                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleCopy(domain)}
                        className="w-7 h-7"
                        title="کپی دامنه"
                      >
                        {copiedDomain === domain ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </Button>

                      <Button
                        variant="dangerGhost"
                        size="icon-sm"
                        onClick={() => handleRemoveDomain(domain)}
                        className="w-7 h-7"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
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
