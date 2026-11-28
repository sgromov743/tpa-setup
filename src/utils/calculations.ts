import type {
  InjectionUnit,
  MachineModel,
  MaterialProfile,
  PartParams,
  PressureUnit,
} from '../types/molding';

export type CalculationWarningCode =
  | 'shot-volume-out-of-range'
  | 'max-dose-stroke-exceeded'
  | 'pressure-limit-exceeded'
  | 'screw-rpm-limit-exceeded';

export interface CalculationWarning {
  code: CalculationWarningCode;
  message: string;
}

export interface ShotCalculation {
  totalWeightG: number;
  shotVolumeCm3: number;
  screwAreaMm2: number;
  dosingStrokeMm: number;
  shotVolumePercent: number;
  warnings: CalculationWarning[];
}

export interface PressureConversion {
  bar: number;
  mpa: number;
  percent: number;
}

export interface HeatingZone {
  zone: number;
  label: string;
  temperatureC: number;
}

export interface ScrewSpeedCalculation {
  requestedRpm: number;
  rpm: number;
  limited: boolean;
}

const assertPositiveFinite = (value: number, name: string): void => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} должен быть положительным конечным числом.`);
  }
};

const assertNonNegativeFinite = (value: number, name: string): void => {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} должен быть неотрицательным конечным числом.`);
  }
};

const interpolateRange = (range: readonly [number, number], ratio: number): number =>
  range[0] + (range[1] - range[0]) * ratio;

export function calculateShot(
  part: PartParams,
  material: MaterialProfile,
  unit: InjectionUnit,
): ShotCalculation {
  assertNonNegativeFinite(part.partWeightG, 'Вес детали');
  assertNonNegativeFinite(part.runnerWeightG, 'Вес литника');
  assertPositiveFinite(part.cavities, 'Количество гнёзд');
  assertPositiveFinite(material.density, 'Плотность материала');
  assertPositiveFinite(unit.screwDiameterMm, 'Диаметр шнека');
  assertPositiveFinite(unit.maxShotVolumeCm3, 'Максимальный объём впрыска');
  assertNonNegativeFinite(material.process.cushionMm[0], 'Ход подушки');

  const totalWeightG = part.partWeightG * part.cavities + part.runnerWeightG;
  const shotVolumeCm3 = totalWeightG / material.density;
  const screwAreaMm2 = (Math.PI * unit.screwDiameterMm ** 2) / 4;
  const dosingStrokeMm = (shotVolumeCm3 * 1000) / screwAreaMm2 + material.process.cushionMm[0];
  const shotVolumePercent = (shotVolumeCm3 / unit.maxShotVolumeCm3) * 100;
  const warnings: CalculationWarning[] = [];

  if (shotVolumePercent < 20 || shotVolumePercent > 80) {
    warnings.push({
      code: 'shot-volume-out-of-range',
      message: `Загрузка цилиндра ${shotVolumePercent.toFixed(1)}% вне рекомендуемого диапазона 20–80%.`,
    });
  }

  if (dosingStrokeMm > unit.maxStrokeMm) {
    warnings.push({
      code: 'max-dose-stroke-exceeded',
      message: `Расчётный ход дозирования ${dosingStrokeMm.toFixed(1)} мм превышает максимальный ход ${unit.maxStrokeMm} мм.`,
    });
  }

  return {
    totalWeightG,
    shotVolumeCm3,
    screwAreaMm2,
    dosingStrokeMm,
    shotVolumePercent,
    warnings,
  };
}

export function calculateScrewRpm(
  linearSpeedMs: number,
  screwDiameterMm: number,
  maxScrewRpm: number,
): ScrewSpeedCalculation {
  assertPositiveFinite(linearSpeedMs, 'Линейная скорость шнека');
  assertPositiveFinite(screwDiameterMm, 'Диаметр шнека');
  assertPositiveFinite(maxScrewRpm, 'Максимальные обороты шнека');

  const requestedRpm = (linearSpeedMs * 60_000) / (Math.PI * screwDiameterMm);
  const rpm = Math.min(requestedRpm, maxScrewRpm);

  return { requestedRpm, rpm, limited: requestedRpm > maxScrewRpm };
}

export function convertPressure(
  value: number,
  from: PressureUnit,
  maxInjectionPressureBar: number,
): PressureConversion {
  assertNonNegativeFinite(value, 'Давление');
  assertPositiveFinite(maxInjectionPressureBar, 'Максимальное давление узла впрыска');

  const bar = from === 'bar'
    ? value
    : from === 'mpa'
      ? value * 10
      : (value / 100) * maxInjectionPressureBar;

  return {
    bar,
    mpa: bar * 0.1,
    percent: (bar / maxInjectionPressureBar) * 100,
  };
}

export function calculateInjectionPressure(
  pressureBar: number,
  unit: InjectionUnit,
  displayUnit: PressureUnit,
): PressureConversion & { displayValue: number; warning: CalculationWarning | null } {
  const converted = convertPressure(pressureBar, 'bar', unit.maxInjectionPressureBar);
  const displayValue = displayUnit === 'bar'
    ? converted.bar
    : displayUnit === 'mpa'
      ? converted.mpa
      : converted.percent;
  const warning = pressureBar > unit.maxInjectionPressureBar
    ? {
        code: 'pressure-limit-exceeded' as const,
        message: `Заданное давление ${pressureBar.toFixed(0)} бар превышает лимит узла впрыска ${unit.maxInjectionPressureBar} бар.`,
      }
    : null;

  return { ...converted, displayValue, warning };
}

export function calculateHeatingZones(
  material: MaterialProfile,
  machine: MachineModel,
  ratio = 0.5,
): HeatingZone[] {
  assertPositiveFinite(machine.controller.heatingZonesCount, 'Количество зон нагрева');
  if (!Number.isFinite(ratio) || ratio < 0 || ratio > 1) {
    throw new RangeError('Доля интерполяции должна быть в диапазоне от 0 до 1.');
  }

  const { hopperZoneC, compressionZoneC, meteringZoneC, nozzleC } = material.temperatures;
  const profile = [hopperZoneC, compressionZoneC, meteringZoneC, nozzleC];
  const zoneCount = Math.floor(machine.controller.heatingZonesCount);
  const zones: HeatingZone[] = Array.from({ length: zoneCount }, (_, index) => {
    const position = zoneCount === 1 ? 1 : index / (zoneCount - 1);
    const segment = position * (profile.length - 1);
    const lowerIndex = Math.floor(segment);
    const upperIndex = Math.min(lowerIndex + 1, profile.length - 1);
    const temperatureC = interpolateRange(profile[lowerIndex], ratio)
      + (interpolateRange(profile[upperIndex], ratio) - interpolateRange(profile[lowerIndex], ratio))
        * (segment - lowerIndex);

    return {
      zone: index + 1,
      label: machine.controller.zoneNumberingDirection === 'fromHopper'
        ? `Зона ${index + 1}`
        : `Зона ${zoneCount - index}`,
      temperatureC,
    };
  });

  return machine.controller.zoneNumberingDirection === 'fromHopper'
    ? zones
    : zones.reverse();
}
