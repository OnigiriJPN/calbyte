import Dexie, { type Table } from 'dexie';
import { DataUnit } from '@/utils/converter';
import { Locale } from '@/utils/i18n';

export interface CalculationHistory {
  id?: number;
  kcal: number;
  unit: DataUnit;
  result: string;
  createdAt: Date;
}

export interface AppSetting {
  key: string;
  value: string;
}

export type ThemeMode = 'system' | 'dark' | 'light' | 'contrast';

export interface AppConfig {
  'calbyte.appconfig.systems.usecustomMsgBoxes': boolean;
  'calbyte.appconfig.chrome.Theme': ThemeMode;
  'calbyte.appconfig.chrome.usebluelightlessmode': boolean;
  'calbyte.appconfig.chrome.bluelightStrength': number;
  'calbyte.appconfig.chrome.UseAnotherOSDetectChangeMsgBoxesChrome': boolean;
}

export const DEFAULT_APP_CONFIG: AppConfig = {
  'calbyte.appconfig.systems.usecustomMsgBoxes': true,
  'calbyte.appconfig.chrome.Theme': 'dark',
  'calbyte.appconfig.chrome.usebluelightlessmode': false,
  'calbyte.appconfig.chrome.bluelightStrength': 50,
  'calbyte.appconfig.chrome.UseAnotherOSDetectChangeMsgBoxesChrome': true,
};

class CalByeteDatabase extends Dexie {
  history!: Table<CalculationHistory, number>;
  settings!: Table<AppSetting, string>;

  constructor() {
    super('CalByeteDB');
    this.version(1).stores({
      history: '++id, kcal, unit, createdAt',
      settings: 'key',
    });
  }
}

export const db = new CalByeteDatabase();

export async function saveLocaleSetting(locale: Locale): Promise<void> {
  await db.settings.put({ key: 'locale', value: locale });
}

export async function getInitialLocale(): Promise<Locale> {
  try {
    const saved = await db.settings.get('locale');
    if (saved && (saved.value === 'ja' || saved.value === 'en')) {
      return saved.value;
    }
  } catch (e) {
    console.error('IndexedDB read error:', e);
  }

  if (typeof navigator !== 'undefined') {
    const browserLang =
      navigator.language ||
      (Array.isArray(navigator.languages) ? navigator.languages[0] : '') ||
      'en';
    if (browserLang.toLowerCase().startsWith('ja')) {
      return 'ja';
    }
  }

  return 'en';
}

export async function loadAppConfig(): Promise<AppConfig> {
  const config: AppConfig = { ...DEFAULT_APP_CONFIG };
  try {
    const allSettings = await db.settings.toArray();
    const map = new Map(allSettings.map((s) => [s.key, s.value]));

    if (map.has('calbyte.appconfig.systems.usecustomMsgBoxes')) {
      config['calbyte.appconfig.systems.usecustomMsgBoxes'] =
        map.get('calbyte.appconfig.systems.usecustomMsgBoxes') === 'true';
    }
    if (map.has('calbyte.appconfig.chrome.Theme')) {
      const t = map.get('calbyte.appconfig.chrome.Theme') as ThemeMode;
      if (['system', 'dark', 'light', 'contrast'].includes(t)) {
        config['calbyte.appconfig.chrome.Theme'] = t;
      }
    }
    if (map.has('calbyte.appconfig.chrome.usebluelightlessmode')) {
      config['calbyte.appconfig.chrome.usebluelightlessmode'] =
        map.get('calbyte.appconfig.chrome.usebluelightlessmode') === 'true';
    }
    if (map.has('calbyte.appconfig.chrome.bluelightStrength')) {
      const num = Number(map.get('calbyte.appconfig.chrome.bluelightStrength'));
      if (!isNaN(num)) {
        config['calbyte.appconfig.chrome.bluelightStrength'] = Math.min(100, Math.max(0, num));
      }
    }
    if (map.has('calbyte.appconfig.chrome.UseAnotherOSDetectChangeMsgBoxesChrome')) {
      config['calbyte.appconfig.chrome.UseAnotherOSDetectChangeMsgBoxesChrome'] =
        map.get('calbyte.appconfig.chrome.UseAnotherOSDetectChangeMsgBoxesChrome') === 'true';
    }
  } catch (e) {
    console.error('Failed to load AppConfig:', e);
  }
  return config;
}

export async function saveAppConfigItem<K extends keyof AppConfig>(
  key: K,
  value: AppConfig[K]
): Promise<void> {
  await db.settings.put({ key, value: String(value) });
}

export async function resetAppConfig(): Promise<AppConfig> {
  const entries = Object.entries(DEFAULT_APP_CONFIG) as [
    keyof AppConfig,
    AppConfig[keyof AppConfig]
  ][];
  for (const [key, val] of entries) {
    await db.settings.put({ key, value: String(val) });
  }
  return { ...DEFAULT_APP_CONFIG };
}
