import { useEffect, useState } from 'react';

export interface DeviceCapabilities {
  prefersReducedMotion: boolean;
  isLowEndDevice: boolean;
  isTouchDevice: boolean;
  canHoverDesktop: boolean;
  shouldUseLenis: boolean;
  shouldUseStickyScenes: boolean;
}

interface NetworkInfoLike {
  saveData?: boolean;
  effectiveType?: string;
}

interface NavigatorExtended extends Navigator {
  deviceMemory?: number;
  connection?: NetworkInfoLike;
}

function readCapabilities(): DeviceCapabilities {
  if (typeof window === 'undefined') {
    return {
      prefersReducedMotion: false,
      isLowEndDevice: false,
      isTouchDevice: false,
      canHoverDesktop: true,
      shouldUseLenis: false,
      shouldUseStickyScenes: true,
    };
  }

  // The visitor can opt back into motion (button in App, or ?motion=on).
  let forced = new URLSearchParams(window.location.search).get('motion') === 'on';
  try {
    if (forced) localStorage.setItem('paradise_motion', 'on');
    forced = forced || localStorage.getItem('paradise_motion') === 'on';
  } catch {
    // Storage unavailable
  }
  const prefersReducedMotion = !forced && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  const canHoverDesktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const nav = navigator as NavigatorExtended;
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 8;
  const memory = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8;
  const saveData = Boolean(nav.connection?.saveData);

  // Only downgrade on genuinely low-memory devices or explicit Data Saver mode
  const isLowEndDevice = cores <= 1 || memory <= 1 || saveData;
  const shouldUseLenis = !prefersReducedMotion && !isLowEndDevice && !isTouchDevice;
  const shouldUseStickyScenes = !prefersReducedMotion && !isLowEndDevice;

  return {
    prefersReducedMotion,
    isLowEndDevice,
    isTouchDevice,
    canHoverDesktop,
    shouldUseLenis,
    shouldUseStickyScenes,
  };
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [caps, setCaps] = useState<DeviceCapabilities>(readCapabilities);

  useEffect(() => {
    const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(pointer: coarse)');
    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    const update = () => setCaps(readCapabilities());

    rmQuery.addEventListener('change', update);
    pointerQuery.addEventListener('change', update);
    hoverQuery.addEventListener('change', update);
    return () => {
      rmQuery.removeEventListener('change', update);
      pointerQuery.removeEventListener('change', update);
      hoverQuery.removeEventListener('change', update);
    };
  }, []);

  return caps;
}
