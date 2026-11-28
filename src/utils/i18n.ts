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
