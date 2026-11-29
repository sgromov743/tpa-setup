'use client';

import { Stack, TextField, Typography } from '@mui/material';
import type { PartParams } from '../types/molding';

interface PartParamsBarProps {
  value: PartParams;
  onChange: (value: PartParams) => void;
}

export default function PartParamsBar({ value, onChange }: PartParamsBarProps) {
  const update = (key: keyof PartParams, rawValue: string) => {
    const number = Number(rawValue);
    onChange({ ...value, [key]: Number.isFinite(number) ? Math.max(0, number) : 0 });
  };

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      alignItems={{ sm: 'center' }}
      sx={{ px: 2, py: 1.5 }}
    >
      <Typography variant="h3" sx={{ flex: 1, minWidth: 170 }}>
        Параметры отливки
      </Typography>
      <TextField
        label="Вес детали, г"
        type="number"
        size="small"
        value={value.partWeightG}
        onChange={(event) => update('partWeightG', event.target.value)}
        slotProps={{ htmlInput: { min: 0, step: 0.1 } }}
        sx={{ width: { sm: 170 } }}
      />
      <TextField
        label="Гнёзд, шт"
        type="number"
        size="small"
        value={value.cavities}
        onChange={(event) => update('cavities', event.target.value)}
        slotProps={{ htmlInput: { min: 1, step: 1 } }}
        sx={{ width: { sm: 150 } }}
      />
      <TextField
        label="Литник, г"
        type="number"
        size="small"
        value={value.runnerWeightG}
        onChange={(event) => update('runnerWeightG', event.target.value)}
        slotProps={{ htmlInput: { min: 0, step: 0.1 } }}
        sx={{ width: { sm: 160 } }}
      />
    </Stack>
  );
}
