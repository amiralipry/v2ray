import React from 'react';
import { Layers, Globe, Shield, Sliders } from 'lucide-react';

export default function TabNavigation({ activeTab, setActiveTab, appsCount, domainsCount }) {
  const tabs = [
    {
      id: 'apps',
      label: 'نرم‌افزارها (Apps Bypass)',
      icon: Layers,
      count: appsCount
    },
    {
      id: 'domains',
      label: 'دامنه‌ها و تست پینگ (Domains & Ping)',
      icon: Globe,
      count: domainsCount
    },
    {
      id: 'domestic',
      label: 'بانک‌ها و سرویس‌های ایران',
      icon: Shield,
      badge: 'هوشمند'
    }
  ];

  return (
    <nav className="flex gap-2 border-b border-slate-800/80 px-6 pt-3 bg-[#0a0e17] shrink-0">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 relative ${
              isActive
                ? 'text-cyan-400 border-cyan-500 bg-[#111726] shadow-sm'
                : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-900/40'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold transition-all ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            )}
            {tab.badge && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
