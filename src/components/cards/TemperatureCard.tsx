'use client';

import { useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import type { MachineModel, MaterialProfile } from '../../types/molding';
import { calculateHeatingZones } from '../../utils/calculations';

interface TemperatureCardProps {
  material: MaterialProfile;
  machine: MachineModel;
}

export default function TemperatureCard({ material, machine }: TemperatureCardProps) {
  const [standby, setStandby] = useState(false);
  const zones = useMemo(
    () => calculateHeatingZones(material, machine),
    [material, machine],
  );
  const standbyTemperature = (material.temperatures.standbyC[0] + material.temperatures.standbyC[1]) / 2;

  return (
    <Card className="print-card" sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" spacing={1} sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="overline" color="secondary.main">02 / ТЕРМОПРОФИЛЬ</Typography>
            <Typography variant="h2">Температуры цилиндра</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
              {machine.controller.name} · {machine.controller.heatingZonesCount} зоны
            </Typography>
          </Box>
          <ToggleButtonGroup
            className="no-print"
            size="small"
            exclusive
            value={standby ? 'standby' : 'working'}
            onChange={(_, value: 'working' | 'standby' | null) => value && setStandby(value === 'standby')}
            aria-label="Температурный режим"
          >
            <ToggleButton value="working">Рабочий</ToggleButton>
            <ToggleButton value="standby">Простой</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
        <Box sx={{ position: 'relative', pt: 2, pb: 1 }}>
          <Box sx={{ position: 'absolute', top: 0, left: 16, right: 16, height: 7, bgcolor: '#718493', borderRadius: 5 }} />
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'stretch' }}>
            {zones.map((zone, index) => {
              const temperature = standby ? standbyTemperature : zone.temperatureC;
              return (
                <Box
                  key={zone.zone}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    p: { xs: 0.75, sm: 1 },
                    pt: 2.25,
                    textAlign: 'center',
                    border: '1px solid',
                    borderColor: standby ? '#d7b377' : '#95b7d2',
                    borderRadius: 1.25,
                    background: standby
                      ? 'linear-gradient(180deg, #fff8eb 0%, #fff 100%)'
                      : `linear-gradient(180deg, ${index >= zones.length - 2 ? '#fff1e7' : '#edf5fb'} 0%, #fff 100%)`,
                  }}
                >
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                    {zone.label}
                  </Typography>
                  <Typography sx={{ fontSize: { xs: '1.05rem', sm: '1.3rem' }, fontWeight: 850, fontVariantNumeric: 'tabular-nums', color: standby ? 'warning.dark' : 'primary.dark', mt: 0.4 }}>
                    {temperature.toFixed(0)}°
                  </Typography>
                  <Typography variant="caption" color="text.secondary">{standby ? 'standby' : '°C'}</Typography>
                </Box>
              );
            })}
          </Stack>
        </Box>
        <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 1.5, pt: 1, borderTop: '1px solid #e1e7ec' }}>
          <Typography variant="caption" color="text.secondary">
            {machine.controller.zoneNumberingDirection === 'fromHopper' ? 'Нумерация от бункера' : 'Нумерация от сопла'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Форма {material.temperatures.moldC[0]}–{material.temperatures.moldC[1]} °C
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
