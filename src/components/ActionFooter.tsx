'use client';

import { useState } from 'react';
import { Alert, Button, Snackbar, Stack } from '@mui/material';
import type { InjectionUnit, MachineModel, MaterialProfile, PartParams } from '../types/molding';
import { calculateShot, calculateScrewRpm } from '../utils/calculations';

interface ActionFooterProps {
  material: MaterialProfile;
  machine: MachineModel;
  unit: InjectionUnit;
  part: PartParams;
}

export default function ActionFooter({ material, machine, unit, part }: ActionFooterProps) {
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const copySummary = async () => {
    try {
      const shot = calculateShot(part, material, unit);
      const screw = calculateScrewRpm(material.process.screwLinearSpeedMs[0], unit.screwDiameterMm, unit.maxScrewRpm);
      const summary = [
        'КАРТА НАЛАДКИ ТПА',
        `Материал: ${material.grade} — ${material.name}`,
        `Станок: ${machine.manufacturer} ${machine.model}, ${machine.clampingForceTons} т`,
        `Узел впрыска: ${unit.unitCode}, Ø${unit.screwDiameterMm} мм`,
        `Отливка: ${part.partWeightG} г × ${part.cavities} гнёзд + литник ${part.runnerWeightG} г`,
        `Общая масса: ${shot.totalWeightG.toFixed(1)} г; объём: ${shot.shotVolumeCm3.toFixed(1)} см³`,
        `Ход дозирования: ${shot.dosingStrokeMm.toFixed(1)} мм (${shot.shotVolumePercent.toFixed(1)}% загрузки)`,
        `Сушка: ${material.drying.tempC[0]}–${material.drying.tempC[1]} °C, ${material.drying.timeHours[0]}–${material.drying.timeHours[1]} ч`,
        `Температура формы: ${material.temperatures.moldC[0]}–${material.temperatures.moldC[1]} °C`,
        `Впрыск: ${material.process.injectionPressureBar[0]}–${material.process.injectionPressureBar[1]} бар`,
        `Обороты шнека: ${screw.rpm.toFixed(0)} об/мин`,
        `Подпитка: ${material.process.holdingPressurePct[0]}–${material.process.holdingPressurePct[1]}%`,
        `Усадка: ${material.tooling.shrinkagePct[0]}–${material.tooling.shrinkagePct[1]}%`,
      ].join('\n');
      await navigator.clipboard.writeText(summary);
      setCopyError(false);
      setSnackbarOpen(true);
    } catch {
      setCopyError(true);
      setSnackbarOpen(true);
    }
  };

  return (
    <>
      <Stack className="no-print" direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ py: 2, justifyContent: 'flex-end' }}>
        <Button variant="outlined" size="large" onClick={() => window.print()}>
          Печать карты наладки (PDF)
        </Button>
        <Button variant="contained" color="secondary" size="large" onClick={copySummary}>
          Скопировать режим
        </Button>
      </Stack>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3500}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={copyError ? 'error' : 'success'} onClose={() => setSnackbarOpen(false)} sx={{ alignItems: 'center' }}>
          {copyError ? 'Не удалось скопировать. Проверьте разрешение буфера обмена.' : 'Сводка режима скопирована.'}
        </Alert>
      </Snackbar>
    </>
  );
}
