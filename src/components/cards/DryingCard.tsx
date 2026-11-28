'use client';

import { useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import type { MaterialProfile } from '../../types/molding';

interface DryingCardProps {
  material: MaterialProfile;
}

function Kpi({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <Box sx={{ p: 1.5, bgcolor: '#f2f5f8', border: '1px solid #d5dee6', borderRadius: 1.5, flex: 1 }}>
      <Typography variant="overline" color="text.secondary" sx={{ display: 'block' }}>{label}</Typography>
      <Typography sx={{ fontSize: '1.45rem', lineHeight: 1.2, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
        {value} <Typography component="span" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>{unit}</Typography>
      </Typography>
    </Box>
  );
}

export default function DryingCard({ material }: DryingCardProps) {
  const [openedMoreThanTwoHours, setOpenedMoreThanTwoHours] = useState(false);
  const dryingTime = openedMoreThanTwoHours
    ? material.drying.openedBagTimeHours
    : material.drying.timeHours;

  return (
    <Card className="print-card" sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" spacing={1} sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="overline" color="secondary.main">01 / СЫРЬЁ</Typography>
            <Typography variant="h2">Сушка гранулята</Typography>
          </Box>
          <FormControlLabel
            className="no-print"
            control={<Switch checked={openedMoreThanTwoHours} onChange={(event) => setOpenedMoreThanTwoHours(event.target.checked)} color="warning" />}
            label={<Typography variant="body2" sx={{ fontWeight: 650 }}>Тара вскрыта &gt; 2 ч</Typography>}
            sx={{ mr: 0 }}
          />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
          <Kpi label="Температура" value={`${material.drying.tempC[0]}–${material.drying.tempC[1]}`} unit="°C" />
          <Kpi label="Время сушки" value={`${dryingTime[0]}–${dryingTime[1]}`} unit="ч" />
          <Kpi label="Макс. влажность" value={material.drying.maxMoisturePct.toLocaleString('ru-RU')} unit="%" />
        </Stack>
        {openedMoreThanTwoHours && (
          <Alert severity="warning" sx={{ mt: 1.5 }}>
            Увеличьте время сушки для вскрытой тары. Влажный PA6 подвержен гидролизу и потере свойств.
          </Alert>
        )}
        {!material.drying.required && (
          <Alert severity="info" sx={{ mt: 1.5 }}>Предварительная сушка для выбранного материала не требуется.</Alert>
        )}
      </CardContent>
    </Card>
  );
}
