import type { MaterialProfile } from '../types/molding';

export const materials: MaterialProfile[] = [
  {
    id: 'pa6-unfilled',
    name: 'Полиамид 6 ненаполненный',
    grade: 'PA6',
    filler: 'unfilled',
    density: 1.14,
    drying: {
      required: true,
      tempC: [80, 90],
      timeHours: [4, 8],
      openedBagTimeHours: [8, 12],
      maxMoisturePct: 0.15,
    },
    temperatures: {
      hopperZoneC: [220, 235],
      compressionZoneC: [230, 245],
      meteringZoneC: [240, 255],
      nozzleC: [240, 255],
      moldC: [60, 85],
      standbyC: [150, 170],
    },
    process: {
      injectionPressureBar: [700, 1200],
      holdingPressurePct: [50, 70],
      injectionSpeedLevel: 'medium',
      backPressureBar: [30, 80],
      screwLinearSpeedMs: [0.15, 0.3],
      decompressionMm: [2, 5],
      cushionMm: [3, 6],
    },
    tooling: {
      shrinkagePct: [0.8, 1.5],
      maxVentDepthMm: 0.025,
      requiresShutOffNozzle: true,
      purgeMaterial: 'HDPE',
    },
    alerts: [
      {
        severity: 'warning',
        message: 'PA6 гигроскопичен: контролируйте влажность гранулята перед переработкой.',
      },
      {
        severity: 'info',
        message: 'Рекомендуется запорное сопло для предотвращения подтекания расплава.',
      },
      {
        severity: 'warning',
        message: 'Максимальная глубина выпаров для материала — 0,025 мм.',
      },
    ],
  },
];
