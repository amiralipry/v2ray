import React from 'react';
import { Layers, Globe, ShieldCheck, Settings, Power, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import Switch from './common/Switch';

export default function Sidebar({
  activeTab,
  setActiveTab,
  appsCount,
  domainsCount,
  v2rayInfo,
  masterBypass,
  setMasterBypass
}) {
  const menuItems = [
    {
      id: 'apps',
      label: 'نرم‌افزارها',
      sub: 'تفکیک پروسه‌های ویندوز',
      icon: Layers,
      count: appsCount
    },
    {
      id: 'domains',
      label: 'دامنه‌ها و تست پینگ',
      sub: 'استثنای وب‌سایت‌ها و تاخیر',
      icon: Globe,
      count: domainsCount
    },
    {
      id: 'domestic',
      label: 'سرویس‌های ایران',
      sub: 'بانک‌ها، دولتی و استریم',
      icon: ShieldCheck,
      badge: 'شاپرک'
    },
    {
      id: 'settings',
      label: 'تنظیمات و پشتیبان',
      sub: 'پیکربندی هسته و سیستم',
      icon: Settings
    }
  ];

  return (
    <aside className="w-64 bg-[#111114] border-l border-white/[0.08] flex flex-col justify-between shrink-0 select-none h-full">
      {/* Top Header / Branding */}
      <div>
        <div className="p-5 border-b border-white/[0.06] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-bold text-base shadow-md shadow-indigo-500/20">
            v2B
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              v2rayN Companion
            </h1>
            <p className="text-[11px] text-zinc-400 font-normal">
              مدیریت هوشمند روتینگ
            </p>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-right transition-all duration-150 ${
                  isActive
                    ? 'bg-indigo-600/15 text-white border border-indigo-500/30 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-indigo-400' : 'text-zinc-500'
                    }`}
                  />
                  <div className="truncate">
                    <div className="text-xs">{item.label}</div>
                    <div className="text-[10px] text-zinc-500 font-normal truncate">
                      {item.sub}
                    </div>
                  </div>
                </div>

                {item.count !== undefined && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono shrink-0 ${
                      isActive
                        ? 'bg-indigo-500/30 text-indigo-300'
                        : 'bg-zinc-800/80 text-zinc-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
                {item.badge && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/20 shrink-0">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Status & Master Toggle Card */}
      <div className="p-4 border-t border-white/[0.06] space-y-3">
        {/* Master Bypass Toggle Card */}
        <div className="p-3 rounded-xl bg-zinc-900/80 border border-white/[0.06] flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-zinc-200">وضعیت بای‌پاس</div>
            <div className="text-[10px] text-zinc-500">
              {masterBypass ? 'استثناها فعال هستند' : 'کل ترافیک پروکسی می‌شود'}
            </div>
          </div>
          <Switch checked={masterBypass} onChange={setMasterBypass} size="sm" />
        </div>

        {/* v2rayN Connection status */}
        <div className="px-3 py-2 rounded-xl bg-zinc-900/50 border border-white/[0.04] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                v2rayInfo?.isRunning
                  ? 'bg-emerald-500 shadow-sm shadow-emerald-500/80'
                  : 'bg-amber-500'
              }`}
            />
            <span className="text-zinc-300 text-[11px] font-medium">
              {v2rayInfo?.isRunning ? 'v2rayN متصل' : 'v2rayN آماده'}
            </span>
          </div>

          {v2rayInfo?.isCoreRunning && (
            <span className="text-[9px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">
              Xray Core
            </span>
          )}
        </div>
      </div>
    </aside>
  );
}
