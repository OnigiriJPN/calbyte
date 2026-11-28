'use client';

import { AppConfig, ThemeMode } from '@/db/db';
import { t, Locale } from '@/utils/i18n';
import { Settings, X, RotateCcw } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  locale: Locale;
  config: AppConfig;
  onUpdate: <K extends keyof AppConfig>(key: K, value: AppConfig[K]) => void;
  onReset: () => void;
  onClose: () => void;
}

export function SettingsModal({
  isOpen,
  locale,
  config,
  onUpdate,
  onReset,
  onClose,
}: SettingsModalProps) {
  if (!isOpen) return null;

  const useCustomMsgBoxes = config['calbyte.appconfig.systems.usecustomMsgBoxes'];
  const useBlueLightLess = config['calbyte.appconfig.chrome.usebluelightlessmode'];
  const bluelightStrength = config['calbyte.appconfig.chrome.bluelightStrength'];
  const useOSDetectChrome =
    config['calbyte.appconfig.chrome.UseAnotherOSDetectChangeMsgBoxesChrome'];
  const currentTheme = config['calbyte.appconfig.chrome.Theme'];

  const themes: { value: ThemeMode; labelKey: string }[] = [
    { value: 'system', labelKey: 'theme_system' },
    { value: 'dark', labelKey: 'theme_dark' },
    { value: 'light', labelKey: 'theme_light' },
    { value: 'contrast', labelKey: 'theme_contrast' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-slate-900 text-slate-100 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 bg-slate-800/80 border-b border-slate-700/80">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold tracking-wide">
              {t(locale, 'settings_title')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6 overflow-y-auto text-sm">
          {/* テーマ */}
          <div className="space-y-2">
            <div>
              <p className="font-semibold text-slate-100">{t(locale, 'cfg_theme')}</p>
              <p className="text-[10px] font-mono text-slate-500">
                calbyte.appconfig.chrome.Theme
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {themes.map((item) => (
                <button
                  key={item.value}
                  onClick={() => onUpdate('calbyte.appconfig.chrome.Theme', item.value)}
                  className={`py-2 px-2 rounded-lg text-xs font-bold border transition ${
                    currentTheme === item.value
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {t(locale, item.labelKey)}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-slate-800" />

          {/* カスタムアラートダイアログ */}
          <div className="space-y-4">
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-100">
                  {t(locale, 'cfg_use_custom_dialog')}
                </p>
                <p className="text-[10px] font-mono text-slate-500 break-all">
                  calbyte.appconfig.systems.usecustomMsgBoxes
                </p>
              </div>
              <input
                type="checkbox"
                checked={useCustomMsgBoxes}
                onChange={(e) =>
                  onUpdate(
                    'calbyte.appconfig.systems.usecustomMsgBoxes',
                    e.target.checked
                  )
                }
                className="mt-1 w-5 h-5 accent-cyan-500 rounded cursor-pointer shrink-0"
              />
            </label>

            {/* OSごとのタイトルバー外観変更（グレーアウト連動） */}
            <div
              className={`pl-3 border-l-2 border-slate-800 transition-opacity ${
                !useCustomMsgBoxes ? 'opacity-40 pointer-events-none' : ''
              }`}
            >
              <label className="flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <p className="font-semibold text-slate-200">
                    {t(locale, 'cfg_os_titlebar')}
                  </p>
                  <p className="text-[10px] font-mono text-slate-500 break-all">
                    calbyte.appconfig.chrome.UseAnotherOSDetectChangeMsgBoxesChrome
                  </p>
                </div>
                <input
                  type="checkbox"
                  disabled={!useCustomMsgBoxes}
                  checked={useOSDetectChrome}
                  onChange={(e) =>
                    onUpdate(
                      'calbyte.appconfig.chrome.UseAnotherOSDetectChangeMsgBoxesChrome',
                      e.target.checked
                    )
                  }
                  className="mt-1 w-5 h-5 accent-cyan-500 rounded cursor-pointer shrink-0"
                />
              </label>
            </div>
          </div>

          <hr className="border-slate-800" />

          {/* ブルーライト削減モード */}
          <div className="space-y-4">
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-100">
                  {t(locale, 'cfg_bluelight')}
                </p>
                <p className="text-[10px] font-mono text-slate-500 break-all">
                  calbyte.appconfig.chrome.usebluelightlessmode
                </p>
              </div>
              <input
                type="checkbox"
                checked={useBlueLightLess}
                onChange={(e) =>
                  onUpdate(
                    'calbyte.appconfig.chrome.usebluelightlessmode',
                    e.target.checked
                  )
                }
                className="mt-1 w-5 h-5 accent-amber-500 rounded cursor-pointer shrink-0"
              />
            </label>

            {/* ブルーライト削減の強さ（グレーアウト連動） */}
            <div
              className={`pl-3 border-l-2 border-slate-800 space-y-2 transition-opacity ${
                !useBlueLightLess ? 'opacity-40 pointer-events-none' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-200">
                    {t(locale, 'cfg_bluelight_strength')}
                  </p>
                  <p className="text-[10px] font-mono text-slate-500">
                    calbyte.appconfig.chrome.bluelightStrength
                  </p>
                </div>
                <span className="font-mono font-bold text-amber-400 text-sm">
                  {bluelightStrength}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!useBlueLightLess}
                value={bluelightStrength}
                onChange={(e) =>
                  onUpdate(
                    'calbyte.appconfig.chrome.bluelightStrength',
                    Number(e.target.value)
                  )
                }
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-800/60 border-t border-slate-800">
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t(locale, 'settings_reset')}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition"
          >
            {t(locale, 'settings_close')}
          </button>
        </div>
      </div>
    </div>
  );
}
