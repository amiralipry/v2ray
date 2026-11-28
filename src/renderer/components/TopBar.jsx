import React from 'react';
import { RefreshCw, Download, Upload } from 'lucide-react';
import Button from './common/Button';

export default function TopBar({
  title,
  subtitle,
  onApply,
  isApplying,
  v2rayInfo,
  onExport,
  onImport
}) {
  return (
    <header className="h-16 bg-[#111114] border-b border-white/[0.08] px-6 flex items-center justify-between shrink-0 select-none">
      <div className="min-w-0">
        <h2 className="text-sm font-bold text-white tracking-tight truncate">{title}</h2>
        <p className="text-[11px] text-zinc-400 mt-0.5 truncate">{subtitle}</p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {/* Segmented Quick Backup buttons */}
        <div className="hidden sm:flex items-center h-9 bg-[#16161a] border border-white/[0.08] rounded-lg p-0.5 gap-0.5">
          <Button
            variant="ghost"
            size="xs"
            onClick={onExport}
            className="h-full px-3 rounded-md text-zinc-300"
            title="خروجی فایل پشتیبان"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            <span>پشتیبان</span>
          </Button>
          <div className="w-px h-4 bg-white/[0.08]" />
          <Button
            variant="ghost"
            size="xs"
            onClick={onImport}
            className="h-full px-3 rounded-md text-zinc-300"
            title="بازیابی فایل پشتیبان"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            <span>بازیابی</span>
          </Button>
        </div>

        {/* Sync & Apply Button */}
        <Button
          variant="primary"
          size="md"
          onClick={onApply}
          disabled={isApplying || !v2rayInfo?.found}
          className="min-w-[172px] font-semibold"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isApplying ? 'animate-spin' : ''}`} />
          <span>{isApplying ? 'در حال اعمال...' : 'اعمال و ذخیره در v2rayN'}</span>
        </Button>
      </div>
    </header>
  );
}
