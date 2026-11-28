'use client';

import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Divider,
  Stack,
  Tab,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import type { InjectionUnit, MachineModel, MaterialProfile, PartParams, PressureUnit } from '../../types/molding';
import {
  calculateInjectionPressure,
  calculateScrewRpm,
  calculateShot,
} from '../../utils/calculations';

interface InjectionCardProps {
  material: MaterialProfile;
  machine: MachineModel;
  unit: InjectionUnit;
  part: PartParams;
}

function Value({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <Box sx={{ py: 1.1 }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{label}</Typography>
      <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', fontVariantNumeric: 'tabular-nums' }}>
        {value} <Typography component="span" sx={{ fontSize: '0.78rem', color: 'text.secondary', fontWeight: 600 }}>{unit}</Typography>
      </Typography>
    </Box>
  );
}

export default function InjectionCard({ material, machine, unit, part }: InjectionCardProps) {
  const [tab, setTab] = useState(0);
  const [pressureUnit, setPressureUnit] = useState<PressureUnit>(machine.controller.defaultPressureUnit);
  const shot = useMemo(() => calculateShot(part, material, unit), [part, material, unit]);
  const pressure = useMemo(
    () => calculateInjectionPressure(material.process.injectionPressureBar[0], unit, pressureUnit),
    [material, unit, pressureUnit],
  );
  const screwSpeed = useMemo(
    () => calculateScrewRpm(material.process.screwLinearSpeedMs[0], unit.screwDiameterMm, unit.maxScrewRpm),
    [material, unit],
  );
  const pressureDigits = pressureUnit === 'bar' ? 0 : pressureUnit === 'mpa' ? 1 : 0;
  const pressureUnitLabel = pressureUnit === 'mpa' ? 'MPa' : pressureUnit === 'percent' ? '%' : 'бар';

  return (
    <Card className="print-card" sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" spacing={1} sx={{ mb: 1, justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="overline" color="secondary.main">03 / ЦИКЛ</Typography>
            <Typography variant="h2">Впрыск и пластикация</Typography>
          </Box>
          <ToggleButtonGroup
            className="no-print"
            size="small"
            exclusive
            value={pressureUnit}
            onChange={(_, value: PressureUnit | null) => value && setPressureUnit(value)}
            aria-label="Единица давления"
          >
            <ToggleButton value="bar">bar</ToggleButton>
            <ToggleButton value="mpa">MPa</ToggleButton>
            <ToggleButton value="percent">%</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
        <Tabs
          className="no-print"
          value={tab}
          onChange={(_, value: number) => setTab(value)}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{ mt: 1, mb: 0.5, minHeight: 40, '& .MuiTab-root': { minHeight: 40, px: 1.2, fontSize: '0.78rem' } }}
        >
          <Tab label="Впрыск и подпитка" />
          <Tab label="Пластификация" />
          <Tab label="Пульт ТПА" />
        </Tabs>
        {tab === 0 && (
          <>
            <Stack direction="row" spacing={2} divider={<Divider orientation="vertical" flexItem />}>
              <Value label="Давление впрыска" value={`${pressure.displayValue.toFixed(pressureDigits)} ${pressureUnitLabel}`} unit="" />
              <Value label="Подпитка" value={`${material.process.holdingPressurePct[0]}–${material.process.holdingPressurePct[1]}`} unit="%" />
              <Value label="Скорость впрыска" value={material.process.injectionSpeedLevel} unit="" />
            </Stack>
            <Typography variant="caption" color="text.secondary">
              Диапазон материала {material.process.injectionPressureBar[0]}–{material.process.injectionPressureBar[1]} бар · лимит узла {unit.maxInjectionPressureBar} бар
            </Typography>
            {pressure.warning && <Alert severity="error" sx={{ mt: 1 }}>{pressure.warning.message}</Alert>}
          </>
        )}
        {tab === 1 && (
          <>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 2 }}>
              <Value label="Общая масса впрыска" value={shot.totalWeightG.toFixed(1)} unit="г" />
              <Value label="Объём впрыска" value={shot.shotVolumeCm3.toFixed(1)} unit="см³" />
              <Value label="Ход дозирования" value={shot.dosingStrokeMm.toFixed(1)} unit="мм" />
              <Value label="Загрузка цилиндра" value={shot.shotVolumePercent.toFixed(1)} unit="%" />
              <Value label="Обороты шнека" value={screwSpeed.rpm.toFixed(0)} unit="об/мин" />
              <Value label="Подпор" value={`${material.process.backPressureBar[0]}–${material.process.backPressureBar[1]}`} unit="бар" />
              <Value label="Декомпрессия" value={`${material.process.decompressionMm[0]}–${material.process.decompressionMm[1]}`} unit="мм" />
              <Value label="Подушка" value={`${material.process.cushionMm[0]}–${material.process.cushionMm[1]}`} unit="мм" />
            </Box>
            {shot.warnings.map((warning) => <Alert severity="warning" key={warning.code} sx={{ mt: 1 }}>{warning.message}</Alert>)}
            {screwSpeed.limited && (
              <Alert severity="warning" sx={{ mt: 1 }}>
                Расчёт {screwSpeed.requestedRpm.toFixed(0)} об/мин ограничен максимумом узла {unit.maxScrewRpm} об/мин.
              </Alert>
            )}
          </>
        )}
        {tab === 2 && (
          <Box sx={{ bgcolor: '#172533', color: '#d9f4ff', p: 2, borderRadius: 1.5, fontFamily: 'monospace' }}>
            <Typography variant="caption" sx={{ color: '#72c9ef', letterSpacing: '.08em' }}>
              {machine.controller.name.toUpperCase()} · UNIT {unit.unitCode}
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mt: 1 }}>
              <Box><Typography variant="caption" sx={{ color: '#8daab8' }}>INJ. PRESSURE</Typography><Typography sx={{ fontWeight: 800 }}>{pressure.displayValue.toFixed(pressureDigits)} {pressureUnitLabel}</Typography></Box>
              <Box><Typography variant="caption" sx={{ color: '#8daab8' }}>HOLDING</Typography><Typography sx={{ fontWeight: 800 }}>{material.process.holdingPressurePct[0]}–{material.process.holdingPressurePct[1]} %</Typography></Box>
              <Box><Typography variant="caption" sx={{ color: '#8daab8' }}>METERING STROKE</Typography><Typography sx={{ fontWeight: 800 }}>{shot.dosingStrokeMm.toFixed(1)} mm</Typography></Box>
              <Box><Typography variant="caption" sx={{ color: '#8daab8' }}>SCREW RPM</Typography><Typography sx={{ fontWeight: 800 }}>{screwSpeed.rpm.toFixed(0)} rpm</Typography></Box>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
