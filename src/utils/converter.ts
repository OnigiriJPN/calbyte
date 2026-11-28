export type DataUnit = 'KB' | 'MB' | 'GB' | 'TB' | 'PB' | 'EB' | 'ZB' | 'YB' | 'RB' | 'QB';

const UNIT_MULTIPLIERS: Record<DataUnit, number> = {
  KB: 1e3,
  MB: 1e6,
  GB: 1e9,
  TB: 1e12,
  PB: 1e15,
  EB: 1e18,
  ZB: 1e21,
  YB: 1e24,
  RB: 1e27,
  QB: 1e30,
};

// 換算基準（1 kcal = 100 MB = 1e8 Bytes）
const BYTES_PER_KCAL = 1e8;

export function convertKcalToData(kcal: number, targetUnit: DataUnit): string {
  if (isNaN(kcal) || kcal < 0) return '0';

  const totalBytes = kcal * BYTES_PER_KCAL;
  const result = totalBytes / UNIT_MULTIPLIERS[targetUnit];

  if (result === 0) return '0';
  if (result < 0.0001 || result >= 1e15) {
    return result.toExponential(4);
  }
  return result.toLocaleString('en-US', { maximumFractionDigits: 6 });
}
