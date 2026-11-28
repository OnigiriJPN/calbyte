'use client';

import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getInitialLocale, saveLocaleSetting, CalculationHistory } from '@/db/db';
import { convertKcalToData, DataUnit } from '@/utils/converter';
import { t, Locale } from '@/utils/i18n';
import { CustomDialog } from '@/components/CustomDialog';
import { History, Share2, Trash2, Globe } from 'lucide-react';

const UNITS: DataUnit[] = ['KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB', 'RB', 'QB'];

export default function Home() {
  const [locale, setLocale] = useState<Locale>('ja');
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [kcalInput, setKcalInput] = useState<string>('500');
  const [selectedUnit, setSelectedUnit] = useState<DataUnit>('GB');

  const [deleteTarget, setDeleteTarget] = useState<CalculationHistory | null>(null);
  const [isSavedDialogOpen, setIsSavedDialogOpen] = useState<boolean>(false);

  useEffect(() => {
    getInitialLocale().then((detectedLocale) => {
      setLocale(detectedLocale);
      setIsLoaded(true);
    });
  }, []);

  const handleToggleLocale = async () => {
    const nextLocale: Locale = locale === 'ja' ? 'en' : 'ja';
    setLocale(nextLocale);
    await saveLocaleSetting(nextLocale);
  };

  const histories = useLiveQuery(() =>
    db.history.orderBy('createdAt').reverse().toArray()
  );

  const numericKcal = parseFloat(kcalInput) || 0;
  const convertedResult = convertKcalToData(numericKcal, selectedUnit);

  const handleSaveHistory = async () => {
    if (numericKcal <= 0) return;
    await db.history.add({
      kcal: numericKcal,
      unit: selectedUnit,
      result: convertedResult,
      createdAt: new Date(),
    });
    setIsSavedDialogOpen(true);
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

  if (!isLoaded) {
    return <main className="min-h-screen bg-slate-950" />;
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-md space-y-6">
        {/* 言語切り替えバー */}
        <div className="flex justify-end">
          <button
            onClick={handleToggleLocale}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-full text-xs font-bold text-slate-300 transition"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            {locale === 'ja' ? '日本語 → EN' : 'English → JP'}
          </button>
        </div>

        {/* ヘッダー */}
        <header className="text-center space-y-2">
          <div className="inline-flex items-center justify-center gap-2.5">
            <span className="bg-gradient-to-tr from-cyan-500 to-blue-500 text-slate-950 font-black px-2.5 py-1 rounded-lg text-sm tracking-wider shadow-md shadow-cyan-500/20">
              CB
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Cal<span className="text-cyan-400">Byete</span>
            </h1>
          </div>
          <p className="text-xs text-slate-400">{t(locale, 'subtitle')}</p>
        </header>

        {/* 計算カード */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div>
            <label className="block text-sm text-slate-400 mb-1">
              {t(locale, 'kcal_label')}
            </label>
            <input
              type="number"
              min="0"
              inputMode="decimal"
              value={kcalInput}
              onChange={(e) => setKcalInput(e.target.value)}
              placeholder={t(locale, 'kcal_placeholder')}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-xl font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              {t(locale, 'unit_label')}
            </label>
            <div className="grid grid-cols-5 gap-2">
              {UNITS.map((unit) => (
                <button
                  key={unit}
                  onClick={() => setSelectedUnit(unit)}
                  className={`py-2 rounded-lg text-sm font-bold transition ${
                    selectedUnit === unit
                      ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/30'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 text-center">
            <p className="text-xs text-slate-500 mb-1">{t(locale, 'result_label')}</p>
            <div className="text-2xl font-mono font-bold text-cyan-400 break-all">
              {convertedResult}{' '}
              <span className="text-base text-slate-300">{selectedUnit}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSaveHistory}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 rounded-xl transition"
            >
              {t(locale, 'save_btn')}
            </button>
            <button
              onClick={() => handleShareX(numericKcal, convertedResult, selectedUnit)}
              className="flex-1 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <Share2 className="w-4 h-4" />
              {t(locale, 'share_btn')}
            </button>
          </div>
        </section>

        {/* 履歴セクション */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2 text-slate-300">
              <History className="w-4 h-4 text-cyan-400" />
              {t(locale, 'history_title')}
            </h2>
            <span className="text-xs text-slate-500">
              {histories?.length ?? 0} {t(locale, 'history_count')}
            </span>
          </div>

          {!histories || histories.length === 0 ? (
            <p className="text-center text-xs text-slate-500 py-4">
              {t(locale, 'history_empty')}
            </p>
          ) : (
            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {histories.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between bg-slate-800/60 p-3 rounded-lg border border-slate-800 text-sm"
                >
                  <div>
                    <span className="text-slate-400">{item.kcal} kcal</span>
                    <span className="mx-2 text-slate-600">→</span>
                    <span className="font-mono font-bold text-cyan-300">
                      {item.result} {item.unit}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleShareX(item.kcal, item.result, item.unit)}
                      className="text-slate-400 hover:text-sky-400 p-1"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(item)}
                      className="text-slate-400 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 保存完了ダイアログ */}
      <CustomDialog
        isOpen={isSavedDialogOpen}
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
            icon: <Share2 className="w-4 h-4" />,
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
            icon: <Trash2 className="w-4 h-4" />,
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
