export type OSPlatform = 'apple' | 'windows';

export function detectOS(): OSPlatform {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'apple';
  }

  const navAny = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  if (navAny.userAgentData?.platform) {
    const p = navAny.userAgentData.platform.toLowerCase();
    if (p.includes('mac') || p.includes('ios') || p.includes('ipad') || p.includes('iphone')) {
      return 'apple';
    }
    if (p.includes('win')) {
      return 'windows';
    }
  }

  const platform = (navigator.platform || '').toLowerCase();
  if (/mac|iphone|ipad|ipod/.test(platform)) {
    return 'apple';
  }
  if (/win/.test(platform)) {
    return 'windows';
  }

  const ua = (navigator.userAgent || '').toLowerCase();
  if (/macintosh|mac os x|iphone|ipad|ipod|crios|fxios|edgios/.test(ua)) {
    return 'apple';
  }
  if (/windows|win32|win64|wow64/.test(ua)) {
    return 'windows';
  }

  if (ua.includes('mac') && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1) {
    return 'apple';
  }

  return 'windows';
}
