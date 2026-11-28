'use client';

import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  db,
  getInitialLocale,
  saveLocaleSetting,
  loadAppConfig,
  saveAppConfigItem,
  resetAppConfig,
  DEFAULT_APP_CONFIG,
  AppConfig,
  CalculationHistory,
} from '@/db/db';
import { convertKcalToData, DataUnit } from '@/utils/converter';
import { t, Locale } from '@/utils/i18n';
import { CustomDialog } from '@/components/CustomDialog';
import { SettingsModal } from '@/components/SettingsModal';
import { History, Share2, Trash2, Globe, Settings } from 'lucide-react';

const UNITS: DataUnit[] = ['KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB', 'RB', 'QB'];

export default function Home() {
  const [locale, setLocale] = useState<Locale>('ja');
  const [appConfig, setAppConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(true);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const [kcalInput, setKcalInput] = useState<string>('500');
  const [selectedUnit, setSelectedUnit] = useState<DataUnit>('GB');

  const [deleteTarget, setDeleteTarget] = useState<CalculationHistory | null>(null);
  const [isSavedDialogOpen, setIsSavedDialogOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // 初期ロード：言語・AppConfig・システムテーマ監視
  useEffect(() => {
    Promise.all([getInitialLocale(), loadAppConfig()]).then(([detectedLocale, cfg]) => {
      setLocale(detectedLocale);
      setAppConfig(cfg);
      setIsLoaded(true);
    });

    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      setSystemPrefersDark(mq.matches);
      const listener = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
      if (mq.addEventListener) {
        mq.addEventListener('change', listener);
        return () => mq.removeEventListener('change', listener);
      }
    }
  }, []);

  const handleToggleLocale = async () => {
    const nextLocale: Locale = locale === 'ja' ? 'en' : 'ja';
    setLocale(nextLocale);
    await saveLocaleSetting(nextLocale);
  };

  const handleUpdateConfig = async <K extends keyof AppConfig>(
    key: K,
    value: AppConfig[K]
  ) => {
    setAppConfig((prev) => ({ ...prev, [key]: value }));
    await saveAppConfigItem(key, value);
  };

  const handleResetConfig = async () => {
    const reset = await resetAppConfig();
    setAppConfig(reset);
  };

  const histories = useLiveQuery(() =>
    db.history.orderBy('createdAt').reverse().toArray()
  );

  const numericKcal = parseFloat(kcalInput) || 0;
  const convertedResult = convertKcalToData(numericKcal, selectedUnit);

  // 保存実行（カスタムダイアログ or 標準alert 分岐）
  const handleSaveHistory = async () => {
    if (numericKcal <= 0) return;
    await db.history.add({
      kcal: numericKcal,
      unit: selectedUnit,
      result: convertedResult,
      createdAt: new Date(),
    });

    if (appConfig['calbyte.appconfig.systems.usecustomMsgBoxes']) {
      setIsSavedDialogOpen(true);
    } else {
      window.alert(t(locale, 'dialog_saved_desc'));
    }
  };

  // 削除要求（カスタムダイアログ or 標準confirm 分岐）
  const handleRequestDelete = async (item: CalculationHistory) => {
    if (appConfig['calbyte.appconfig.systems.usecustomMsgBoxes']) {
      setDeleteTarget(item);
    } else {
      const ok = window.confirm(
        t(locale, 'dialog_delete_desc', {
          kcal: item.kcal,
          result: item.result,
          unit: item.unit,
        })
      );
      if (ok && item.id) {
        await db.history.delete(item.id);
      }
    }
  };

  const confirmDeleteHistory = async () => {
    if (deleteTarget?.id) {
      await db.history.delete(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  const handleShareX = (kcal: number, result: string, unit: DataUnit) => {
    const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const body = t(locale, 'share_text', { kcal, result, unit });
    const fullText = `${body}\n${appUrl}`;
    const url = `https://twitter.com{encodeURIComponent(fullText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // 有効なテーマの解決
  const rawTheme = appConfig['calbyte.appconfig.chrome.Theme'];
  const effectiveTheme: 'dark' | 'light' | 'contrast' =
    rawTheme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : rawTheme;

  const themeStyles = {
    dark: {
      main: 'bg-slate-950 text-slate-100',
      topBtn: 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300',
      title: 'text-white',
      subText: 'text-slate-400',
      card: 'bg-slate-900 border-slate-800 shadow-xl',
      input: 'bg-slate-800 border-slate-700 text-white focus:border-cyan-500',
      unitIdle: 'bg-slate-800 text-slate-300 hover:bg-slate-700',
      unitActive: 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/30',
      resultBox: 'bg-slate-950 border-slate-800',
      resultVal: 'text-cyan-400',
      saveBtn: 'bg-slate-800 hover:bg-slate-700 text-white',
      historyItem: 'bg-slate-800/60 border-slate-800',
    },
    light: {
      main: 'bg-slate-100 text-slate-900',
      topBtn: 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-sm',
      title: 'text-slate-900',
      subText: 'text-slate-600',
      card: 'bg-white border-slate-200 shadow-lg',
      input: 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-600',
      unitIdle: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
      unitActive: 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20',
      resultBox: 'bg-slate-50 border-slate-200',
      resultVal: 'text-cyan-600',
      saveBtn: 'bg-slate-200 hover:bg-slate-300 text-slate-900',
      historyItem: 'bg-slate-50 border-slate-200',
    },
    contrast: {
      main: 'bg-black text-white',
      topBtn: 'bg-black hover:bg-neutral-900 border-2 border-yellow-400 text-yellow-300',
      title: 'text-white',
      subText: 'text-yellow-300',
      card: 'bg-black border-2 border-white',
      input: 'bg-black border-2 border-yellow-400 text-yellow-300 focus:border-cyan-400',
      unitIdle: 'bg-black border border-white text-white hover:bg-neutral-900',
      unitActive: 'bg-yellow-400 text-black border-2 border-yellow-400',
      resultBox: 'bg-black border-2 border-cyan-400',
      resultVal: 'text-yellow-300',
      saveBtn: 'bg-black border-2 border-white text-white hover:bg-neutral-900',
      historyItem: 'bg-black border border-white',
    },
  }[effectiveTheme];

  if (!isLoaded) {
    return <main className="min-h-screen bg-slate-950" />;
  }

  return (
    <main
      className={`min-h-screen p-4 md:p-8 flex flex-col items-center transition-colors duration-200 ${themeStyles.main}`}
    >
      {/* ブルーライト削減モード オーバーレイ */}
      {appConfig['calbyte.appconfig.chrome.usebluelightlessmode'] && (
        <div
          aria-hidden="true"
          style={{
            backgroundColor: `rgba(255, 160, 40, ${
              (appConfig['calbyte.appconfig.chrome.bluelightStrength'] / 100) * 0.45
            })`,
          }}
          className="fixed inset-0 z-[100] pointer-events-none mix-blend-multiply transition-colors duration-150"
        />
      )}

      <div className="w-full max-w-md space-y-6">
        {/* トップバー：設定ボタン ＆ 言語切り替えボタン */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-full text-xs font-bold transition ${themeStyles.topBtn}`}
          >
            <Settings className="w-3.5 h-3.5 text-cyan-500" />
            {t(locale, 'settings_btn')}
          </button>

          <button
            onClick={handleToggleLocale}
            className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-full text-xs font-bold transition ${themeStyles.topBtn}`}
          >
            <Globe className="w-3.5 h-3.5 text-cyan-500" />
            {locale === 'ja' ? '日本語 → EN' : 'English → JP'}
          </button>
        </div>

        {/* ヘッダー */}
        <header className="text-center space-y-2">
          <div className="inline-flex items-center justify-center gap-2.5">
            <span className="bg-gradient-to-tr from-cyan-500 to-blue-500 text-slate-950 font-black px-2.5 py-1 rounded-lg text-sm tracking-wider shadow-md shadow-cyan-500/20">
              CB
            </span>
            <h1 className={`text-2xl font-extrabold tracking-tight ${themeStyles.title}`}>
              Cal<span className="text-cyan-500">Byete</span>
            </h1>
          </div>
          <p className={`text-xs ${themeStyles.subText}`}>{t(locale, 'subtitle')}</p>
        </header>

        {/* 計算カード */}
        <section className={`border rounded-2xl p-6 space-y-5 ${themeStyles.card}`}>
          <div>
            <label className={`block text-sm mb-1 ${themeStyles.subText}`}>
              {t(locale, 'kcal_label')}
            </label>
            <input
              type="number"
              min="0"
              inputMode="decimal"
              value={kcalInput}
              onChange={(e) => setKcalInput(e.target.value)}
              placeholder={t(locale, 'kcal_placeholder')}
              className={`w-full border rounded-lg px-4 py-3 text-xl font-mono focus:outline-none ${themeStyles.input}`}
            />
          </div>

          <div>
            <label className={`block text-sm mb-2 ${themeStyles.subText}`}>
              {t(locale, 'unit_label')}
            </label>
            <div className="grid grid-cols-5 gap-2">
              {UNITS.map((unit) => (
                <button
                  key={unit}
                  onClick={() => setSelectedUnit(unit)}
                  className={`py-2 rounded-lg text-sm font-bold transition ${
                    selectedUnit === unit? themeStyles.unitActive
: themeStyles.unitIdle
}`}
>
{unit}

))}

<div className={rounded-xl p-4 border text-center ${themeStyles.resultBox}}>
{t(locale, 'result_label')}
<div className={text-2xl font-mono font-bold break-all ${themeStyles.resultVal}}>
{convertedResult}{' '}
{selectedUnit}

<button
onClick={handleSaveHistory}
className={flex-1 font-semibold py-3 rounded-xl transition ${themeStyles.saveBtn}}
>
{t(locale, 'save_btn')}

<button
onClick={() => handleShareX(numericKcal, convertedResult, selectedUnit)}
className="flex-1 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
>

{t(locale, 'share_btn')}

{/* 履歴セクション */}
{t(locale, 'history_title')}

<span className={text-xs ${themeStyles.subText}}>
{histories?.length ?? 0} {t(locale, 'history_count')}

{!histories || histories.length === 0 ? (
{t(locale, 'history_empty')}
) : (
{histories.map((item) => ())}
)}
{/* 設定モーダル */}
<SettingsModal
isOpen={isSettingsOpen}
locale={locale}
config={appConfig}
onUpdate={handleUpdateConfig}
onReset={handleResetConfig}
onClose={() => setIsSettingsOpen(false)}
/>
{/* 保存完了ダイアログ */}
<CustomDialog
isOpen={isSavedDialogOpen}
useOSChrome={
appConfig['calbyte.appconfig.chrome.UseAnotherOSDetectChangeMsgBoxesChrome']
}
title={t(locale, 'dialog_saved_title')}
description={t(locale, 'dialog_saved_desc')}
onClose={() => setIsSavedDialogOpen(false)}
actions={[
{
label: t(locale, 'dialog_close'),
variant: 'secondary',
onClick: () => setIsSavedDialogOpen(false),
},
{
label: t(locale, 'dialog_share_now'),
variant: 'sky',
icon: ,
onClick: () => {
setIsSavedDialogOpen(false);
handleShareX(numericKcal, convertedResult, selectedUnit);
},
},
]}
/>
{/* 削除確認ダイアログ */}
<CustomDialog
isOpen={deleteTarget !== null}
layout="col"
useOSChrome={
appConfig['calbyte.appconfig.chrome.UseAnotherOSDetectChangeMsgBoxesChrome']
}
title={t(locale, 'dialog_delete_title')}
description={
deleteTarget
? t(locale, 'dialog_delete_desc', {
kcal: deleteTarget.kcal,
result: deleteTarget.result,
unit: deleteTarget.unit,
})
: ''
}
onClose={() => setDeleteTarget(null)}
actions={[
{
label: t(locale, 'dialog_confirm_delete'),
variant: 'danger',
icon: ,
onClick: confirmDeleteHistory,
},
{
label: t(locale, 'dialog_clear_all'),
variant: 'danger',
onClick: async () => {
await db.history.clear();
setDeleteTarget(null);
},
},
{
label: t(locale, 'dialog_cancel'),
variant: 'secondary',
onClick: () => setDeleteTarget(null),
},
]}
/>

);
}
