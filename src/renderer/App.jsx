import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import AppsBypassTab from './components/AppsBypassTab';
import DomainsBypassTab from './components/DomainsBypassTab';
import DomesticListTab from './components/DomesticListTab';
import SettingsTab from './components/SettingsTab';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('apps');
  const [v2rayInfo, setV2rayInfo] = useState(null);
  const [apps, setApps] = useState([]);
  const [domains, setDomains] = useState([]);
  const [domesticEnabled, setDomesticEnabled] = useState(true);
  const [masterBypass, setMasterBypass] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    initApp();
  }, []);

  const initApp = async () => {
    if (window.api) {
      try {
        const info = await window.api.detectV2rayN();
        setV2rayInfo(info);

        const state = await window.api.getState();
        if (state) {
          setApps(state.bypassedApps || []);
          setDomains(state.bypassedDomains || []);
          setDomesticEnabled(state.domesticListsEnabled !== false);
          setMasterBypass(state.masterBypass !== false);
        }
      } catch (err) {
        console.error('Initialization error:', err);
      }
    }
  };

  useEffect(() => {
    if (window.api?.saveState && apps.length > 0) {
      window.api.saveState({
        bypassedApps: apps,
        bypassedDomains: domains,
        domesticListsEnabled: domesticEnabled,
        masterBypass: masterBypass
      });
    }
  }, [apps, domains, domesticEnabled, masterBypass]);

  const handleApply = async () => {
    if (!window.api?.applyBypassRules) return;

    setIsApplying(true);
    setNotification(null);

    const currentState = {
      bypassedApps: masterBypass ? apps : [],
      bypassedDomains: masterBypass ? domains : [],
      domesticListsEnabled: masterBypass ? domesticEnabled : false,
      masterBypass: masterBypass
    };

    try {
      const res = await window.api.applyBypassRules(currentState);
      if (res.dbUpdated || res.configUpdated) {
        setNotification({
          type: 'success',
          text: 'قوانین با موفقیت ذخیره شد. در v2rayN یک‌بار روی سرور کلید Enter را بزنید (یا Restart Service).'
        });
      } else {
        setNotification({
          type: 'error',
          text: res.message || 'خطا در اعمال قوانین روی فایل‌های v2rayN.'
        });
      }
    } catch (err) {
      setNotification({
        type: 'error',
        text: `خطا در ارتباط: ${err.message}`
      });
    } finally {
      setIsApplying(false);
      setTimeout(() => setNotification(null), 7000);
    }
  };

  const handleExport = async () => {
    if (window.api?.exportConfig) {
      const res = await window.api.exportConfig();
      if (res.success) {
        setNotification({
          type: 'success',
          text: `فایل پشتیبان با موفقیت ذخیره شد: ${res.filePath}`
        });
      }
    }
  };

  const handleImport = async () => {
    if (window.api?.importConfig) {
      const res = await window.api.importConfig();
      if (res.success && res.state) {
        setApps(res.state.bypassedApps || []);
        setDomains(res.state.bypassedDomains || []);
        setDomesticEnabled(res.state.domesticListsEnabled !== false);
        setNotification({
          type: 'success',
          text: 'فایل پشتیبان با موفقیت بازیابی شد.'
        });
      }
    }
  };

  const handleRefreshDetection = async () => {
    if (window.api?.detectV2rayN) {
      const info = await window.api.detectV2rayN();
      setV2rayInfo(info);
    }
  };

  const handleSetPath = async (path) => {
    if (window.api?.setV2rayPath) {
      const res = await window.api.setV2rayPath(path);
      if (res.success) {
        await handleRefreshDetection();
      }
      return res;
    }
    return { success: false };
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'apps':
        return {
          title: 'مدیریت استثنای نرم‌افزارها (Applications)',
          subtitle: 'انتخاب پروسه‌های ویندوز برای خروج از تانل و اتصال مستقیم'
        };
      case 'domains':
        return {
          title: 'دامنه‌های سفارشی و تست پینگ (Domains & Latency)',
          subtitle: 'مدیریت آدرس‌های اینترنتی مستقیم و ارزیابی تاخیر شبکه'
        };
      case 'domestic':
        return {
          title: 'سرویس‌ها و بانک‌های ایرانی (Domestic Bypass)',
          subtitle: 'اتصال پایدار به درگاه‌های شاپرک، بانک‌ها و خدمات دولتی'
        };
      case 'settings':
        return {
          title: 'تنظیمات، پایگاه داده و استارت‌آپ (System & Settings)',
          subtitle: 'پیکربندی هسته v2rayN، پشتیبان‌گیری و اجرای خودکار ویندوز'
        };
      default:
        return { title: '', subtitle: '' };
    }
  };

  const tabInfo = getTabTitle();

  return (
    <div className="flex h-screen bg-[#09090b] text-zinc-100 overflow-hidden font-sans select-none">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        appsCount={apps.filter((a) => a.enabled).length}
        domainsCount={domains.length}
        v2rayInfo={v2rayInfo}
        masterBypass={masterBypass}
        setMasterBypass={setMasterBypass}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden bg-[#09090b] relative">
        {/* TopBar */}
        <TopBar
          title={tabInfo.title}
          subtitle={tabInfo.subtitle}
          onApply={handleApply}
          isApplying={isApplying}
          v2rayInfo={v2rayInfo}
          onExport={handleExport}
          onImport={handleImport}
        />

        {/* Floating Toast Notification */}
        {notification && (
          <div
            className={`absolute top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2.5 shadow-2xl transition-all border ${
              notification.type === 'success'
                ? 'bg-zinc-900 border-emerald-500/30 text-emerald-300'
                : 'bg-zinc-900 border-rose-500/30 text-rose-300'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span className="font-medium">{notification.text}</span>
            <button
              onClick={() => setNotification(null)}
              className="text-zinc-500 hover:text-white mr-2 text-[11px]"
            >
              ×
            </button>
          </div>
        )}

        {/* Canvas Body */}
        <main className="flex-1 overflow-hidden">
          {activeTab === 'apps' && (
            <AppsBypassTab apps={apps} setApps={setApps} />
          )}
          {activeTab === 'domains' && (
            <DomainsBypassTab domains={domains} setDomains={setDomains} />
          )}
          {activeTab === 'domestic' && (
            <DomesticListTab
              domesticEnabled={domesticEnabled}
              setDomesticEnabled={setDomesticEnabled}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsTab
              v2rayInfo={v2rayInfo}
              onRefreshDetection={handleRefreshDetection}
              onSetPath={handleSetPath}
              onExport={handleExport}
              onImport={handleImport}
            />
          )}
        </main>
      </div>
    </div>
  );
}
