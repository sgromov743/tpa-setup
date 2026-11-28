export type MaterialFiller = 'unfilled' | 'gf30' | 'mineral' | 'mos2';
export type InjectionSpeedLevel = 'low' | 'medium' | 'high';
export type AlertSeverity = 'error' | 'warning' | 'info';
export type ZoneNumberingDirection = 'fromHopper' | 'fromNozzle';
export type PressureUnit = 'bar' | 'mpa' | 'percent';
export type SpeedUnit = 'mm_s' | 'cm3_s' | 'percent';

export interface MaterialAlert {
  severity: AlertSeverity;
  message: string;
}

export interface MaterialProfile {
  id: string;
  name: string;
  grade: string;
  filler: MaterialFiller;
  density: number;
  drying: {
    required: boolean;
    tempC: [number, number];
    timeHours: [number, number];
    openedBagTimeHours: [number, number];
    maxMoisturePct: number;
  };
  temperatures: {
    hopperZoneC: [number, number];
    compressionZoneC: [number, number];
    meteringZoneC: [number, number];
    nozzleC: [number, number];
    moldC: [number, number];
    standbyC: [number, number];
  };
  process: {
    injectionPressureBar: [number, number];
    holdingPressurePct: [number, number];
    injectionSpeedLevel: InjectionSpeedLevel;
    backPressureBar: [number, number];
    screwLinearSpeedMs: [number, number];
    decompressionMm: [number, number];
    cushionMm: [number, number];
  };
  tooling: {
    shrinkagePct: [number, number];
    maxVentDepthMm: number;
    requiresShutOffNozzle: boolean;
    purgeMaterial: string;
  };
  alerts: MaterialAlert[];
}

export interface InjectionUnit {
  unitCode: string;
  screwDiameterMm: number;
  maxInjectionPressureBar: number;
  maxStrokeMm: number;
  maxShotVolumeCm3: number;
  maxInjectionSpeedMmS: number;
  maxScrewRpm: number;
}

export interface MachineModel {
  id: string;
  manufacturer: string;
  series: string;
  model: string;
  clampingForceTons: number;
  injectionUnits: InjectionUnit[];
  controller: {
    name: string;
    heatingZonesCount: number;
    zoneNumberingDirection: ZoneNumberingDirection;
    defaultPressureUnit: PressureUnit;
    defaultSpeedUnit: SpeedUnit;
  };
}

export interface PartParams {
  partWeightG: number;
  cavities: number;
  runnerWeightG: number;
}
