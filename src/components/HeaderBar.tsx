'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AppBar,
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography,
} from '@mui/material';
import type { MachineModel, MaterialProfile } from '../types/molding';

export interface ParkMachine {
  id: string;
  label: string;
  machineId: string;
  unitCode: string;
}

interface HeaderBarProps {
  materials: MaterialProfile[];
  machines: MachineModel[];
  material: MaterialProfile;
  machine: MachineModel;
  unitCode: string;
  park: ParkMachine[];
  onMaterialChange: (material: MaterialProfile) => void;
  onMachineChange: (machine: MachineModel) => void;
  onUnitChange: (unitCode: string) => void;
  onParkChange: (park: ParkMachine[]) => void;
}

export default function HeaderBar({
  materials,
  machines,
  material,
  machine,
  unitCode,
  park,
  onMaterialChange,
  onMachineChange,
  onUnitChange,
  onParkChange,
}: HeaderBarProps) {
  const [role, setRole] = useState<'operator' | 'technologist'>('operator');
  const [inventoryLabel, setInventoryLabel] = useState('ТПА №1');
  const [selectedParkId, setSelectedParkId] = useState<string | null>(null);
  const [materialDialogOpen, setMaterialDialogOpen] = useState(false);
  const [materialJson, setMaterialJson] = useState('');
  const [materialError, setMaterialError] = useState('');
  const manufacturers = useMemo(
    () => [...new Set(machines.map((item) => item.manufacturer))],
    [machines],
  );
  const models = useMemo(
    () => machines.filter((item) => item.manufacturer === machine.manufacturer),
    [machines, machine.manufacturer],
  );
  const selectedParkMachine = park.find((item) => item.id === selectedParkId);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('tpa-setup-park');
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        onParkChange(parsed.filter((item): item is ParkMachine => (
          typeof item?.id === 'string'
          && typeof item?.label === 'string'
          && typeof item?.machineId === 'string'
          && typeof item?.unitCode === 'string'
        )));
      }
    } catch {
      onParkChange([]);
    }
  }, [onParkChange]);

  const savePark = (nextPark: ParkMachine[]) => {
    onParkChange(nextPark);
    window.localStorage.setItem('tpa-setup-park', JSON.stringify(nextPark));
  };

  const addMaterial = () => {
    try {
      const parsed: unknown = JSON.parse(materialJson);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('JSON должен содержать один объект материала.');
      }
      const candidate = parsed as Partial<MaterialProfile>;
      if (
        typeof candidate.id !== 'string'
        || typeof candidate.name !== 'string'
        || typeof candidate.grade !== 'string'
        || typeof candidate.density !== 'number'
        || !Array.isArray(candidate.alerts)
        || !candidate.drying
        || !candidate.temperatures
        || !candidate.process
        || !candidate.tooling
      ) {
        throw new Error('В JSON отсутствуют обязательные поля MaterialProfile.');
      }
      if (materials.some((item) => item.id === candidate.id)) {
        throw new Error('Материал с таким id уже существует.');
      }
      onMaterialChange(candidate as MaterialProfile);
      setMaterialDialogOpen(false);
      setMaterialJson('');
      setMaterialError('');
    } catch (error) {
      setMaterialError(error instanceof Error ? error.message : 'Не удалось прочитать JSON.');
    }
  };

  return (
    <>
      <AppBar position="static" color="primary" className="no-print">
        <Toolbar sx={{ maxWidth: 1440, width: '100%', mx: 'auto', gap: 2, flexWrap: 'wrap', py: 1 }}>
          <Box sx={{ flexGrow: 1, minWidth: 230 }}>
            <Typography variant="overline" sx={{ color: 'rgba(255,255,255,.72)', lineHeight: 1.2 }}>
              Технологическая карта
            </Typography>
            <Typography variant="h2" sx={{ color: '#fff' }}>
              Помощник наладчика ТПА
            </Typography>
          </Box>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={role}
            onChange={(_, value: 'operator' | 'technologist' | null) => value && setRole(value)}
            aria-label="Роль пользователя"
            sx={{ bgcolor: '#fff', '& .Mui-selected': { color: 'primary.dark' } }}
          >
            <ToggleButton value="operator">Оператор</ToggleButton>
            <ToggleButton value="technologist">Технолог</ToggleButton>
          </ToggleButtonGroup>
        </Toolbar>
      </AppBar>

      <Box className="no-print" sx={{ bgcolor: '#e8eef3', borderBottom: '1px solid #cbd5df', p: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          sx={{ maxWidth: 1440, mx: 'auto', alignItems: { md: 'center' } }}
        >
          <Autocomplete
            size="small"
            options={materials}
            value={material}
            getOptionLabel={(option) => `${option.grade} — ${option.name}`}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={(_, value) => value && onMaterialChange(value)}
            sx={{ minWidth: { md: 270 }, flex: 1 }}
            renderInput={(params) => <TextField {...params} label="Материал" />}
          />
          <Autocomplete
            size="small"
            options={manufacturers}
            value={machine.manufacturer}
            onChange={(_, value) => {
              const first = machines.find((item) => item.manufacturer === value);
              if (first) onMachineChange(first);
            }}
            sx={{ minWidth: { md: 170 }, flex: 0.7 }}
            renderInput={(params) => <TextField {...params} label="Производитель" />}
          />
          <Autocomplete
            size="small"
            options={models}
            value={machine}
            getOptionLabel={(option) => `${option.model} · ${option.clampingForceTons} т`}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={(_, value) => value && onMachineChange(value)}
            sx={{ minWidth: { md: 250 }, flex: 1 }}
            renderInput={(params) => <TextField {...params} label="Модель ТПА" />}
          />
          <Autocomplete
            size="small"
            options={machine.injectionUnits}
            value={machine.injectionUnits.find((item) => item.unitCode === unitCode) ?? machine.injectionUnits[0]}
            getOptionLabel={(option) => `Узел ${option.unitCode} · Ø${option.screwDiameterMm} мм`}
            isOptionEqualToValue={(option, value) => option.unitCode === value.unitCode}
            onChange={(_, value) => value && onUnitChange(value.unitCode)}
            sx={{ minWidth: { md: 215 }, flex: 0.8 }}
            renderInput={(params) => <TextField {...params} label="Узел впрыска" />}
          />
          <Autocomplete
            size="small"
            options={park}
            value={selectedParkMachine ?? null}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={(_, value) => {
              setSelectedParkId(value?.id ?? null);
              if (!value) return;
              const savedMachine = machines.find((item) => item.id === value.machineId);
              if (savedMachine) {
                onMachineChange(savedMachine);
                if (savedMachine.injectionUnits.some((item) => item.unitCode === value.unitCode)) {
                  onUnitChange(value.unitCode);
                }
              }
            }}
            sx={{ minWidth: { md: 210 }, flex: 0.8 }}
            renderInput={(params) => <TextField {...params} label="Парк цеха" placeholder="Быстрый выбор" />}
          />
          {role === 'technologist' && (
            <Stack direction="row" spacing={1}>
              <TextField
                size="small"
                label="Инвентарный номер"
                value={inventoryLabel}
                onChange={(event) => setInventoryLabel(event.target.value)}
                sx={{ width: 155, bgcolor: '#fff' }}
              />
              <Button
                variant="contained"
                color="secondary"
                onClick={() => {
                  if (!inventoryLabel.trim()) return;
                  const entry: ParkMachine = {
                    id: `${machine.id}:${unitCode}:${Date.now()}`,
                    label: inventoryLabel.trim(),
                    machineId: machine.id,
                    unitCode,
                  };
                  savePark([...park, entry]);
                  setSelectedParkId(entry.id);
                }}
                sx={{ whiteSpace: 'nowrap' }}
              >
                Сохранить в парк
              </Button>
              <Button variant="outlined" color="inherit" onClick={() => setMaterialDialogOpen(true)}>
                + Материал
              </Button>
            </Stack>
          )}
        </Stack>
      </Box>

      <Dialog open={materialDialogOpen} onClose={() => setMaterialDialogOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Добавить материал из JSON</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            multiline
            minRows={12}
            fullWidth
            value={materialJson}
            onChange={(event) => setMaterialJson(event.target.value)}
            placeholder={'{\n  "id": "...",\n  "name": "...",\n  ...\n}'}
            error={Boolean(materialError)}
            helperText={materialError || 'Объект должен соответствовать типу MaterialProfile.'}
            sx={{ mt: 1, '& textarea': { fontFamily: 'monospace', fontSize: 13 } }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMaterialDialogOpen(false)}>Отмена</Button>
          <Button variant="contained" onClick={addMaterial}>Добавить</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
