'use client';

import { useMemo, useState } from 'react';
import { Box, Grid, Paper, Stack, Typography } from '@mui/material';
import { machines as initialMachines } from '../data/machines';
import { materials as initialMaterials } from '../data/materials';
import type { InjectionUnit, MachineModel, MaterialProfile, PartParams } from '../types/molding';
import ActionFooter from './ActionFooter';
import HeaderBar, { type ParkMachine } from './HeaderBar';
import PartParamsBar from './PartParamsBar';
import DryingCard from './cards/DryingCard';
import InjectionCard from './cards/InjectionCard';
import TemperatureCard from './cards/TemperatureCard';
import ToolingCard from './cards/ToolingCard';

export default function Dashboard() {
  const [materials, setMaterials] = useState<MaterialProfile[]>(initialMaterials);
  const [selectedMaterialId, setSelectedMaterialId] = useState(initialMaterials[0].id);
  const [machines] = useState<MachineModel[]>(initialMachines);
  const [machineId, setMachineId] = useState(initialMachines[0].id);
  const [unitCode, setUnitCode] = useState(initialMachines[0].injectionUnits[0].unitCode);
  const [part, setPart] = useState<PartParams>({ partWeightG: 24, cavities: 2, runnerWeightG: 8 });
  const [park, setPark] = useState<ParkMachine[]>([]);
  const material = materials.find((item) => item.id === selectedMaterialId) ?? materials[0];
  const machine = machines.find((item) => item.id === machineId) ?? machines[0];
  const unit = machine.injectionUnits.find((item) => item.unitCode === unitCode) ?? machine.injectionUnits[0];
  const totalWeight = useMemo(
    () => part.partWeightG * part.cavities + part.runnerWeightG,
    [part],
  );

  const handleMachineChange = (nextMachine: MachineModel) => {
    setMachineId(nextMachine.id);
    setUnitCode(nextMachine.injectionUnits[0].unitCode);
  };

  return (
    <Box sx={{ minHeight: '100vh', pb: 3 }}>
      <HeaderBar
        materials={materials}
        machines={machines}
        material={material}
        machine={machine}
        unitCode={unit.unitCode}
        park={park}
        onMaterialChange={(nextMaterial) => {
          if (!materials.some((item) => item.id === nextMaterial.id)) {
            setMaterials((current) => [...current, nextMaterial]);
          }
          setSelectedMaterialId(nextMaterial.id);
        }}
        onMachineChange={handleMachineChange}
        onUnitChange={setUnitCode}
        onParkChange={setPark}
      />

      <Box component="main" sx={{ maxWidth: 1440, mx: 'auto', px: { xs: 1.5, sm: 2.5 }, pt: 2.5 }}>
        <Paper className="print-card" sx={{ mb: 2 }}>
          <PartParamsBar value={part} onChange={setPart} />
        </Paper>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          alignItems={{ sm: 'center' }}
          justifyContent="space-between"
          sx={{ mb: 1.5 }}
        >
          <Box>
            <Typography variant="h1">Карта режима переработки</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
              {machine.manufacturer} {machine.model} · узел {unit.unitCode} · {machine.controller.name}
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Масса впрыска <strong>{totalWeight.toFixed(1)} г</strong>
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}><DryingCard material={material} /></Grid>
          <Grid size={{ xs: 12, md: 6 }}><TemperatureCard material={material} machine={machine} /></Grid>
          <Grid size={{ xs: 12, md: 6 }}><InjectionCard material={material} machine={machine} unit={unit} part={part} /></Grid>
          <Grid size={{ xs: 12, md: 6 }}><ToolingCard material={material} /></Grid>
        </Grid>

        <Box component="footer" sx={{ mt: 1 }}>
          <ActionFooter material={material} machine={machine} unit={unit} part={part} />
        </Box>
      </Box>
    </Box>
  );
}
