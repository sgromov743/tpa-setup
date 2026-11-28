'use client';

import { Alert, Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import type { MaterialProfile } from '../../types/molding';

interface ToolingCardProps {
  material: MaterialProfile;
}

export default function ToolingCard({ material }: ToolingCardProps) {
  return (
    <Card className="print-card" sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="overline" color="secondary.main">04 / ОСНАСТКА</Typography>
        <Typography variant="h2" sx={{ mb: 1.5 }}>Оснастка и сервис</Typography>
        <Stack spacing={1}>
          {material.tooling.requiresShutOffNozzle && (
            <Alert severity="warning" variant="outlined">Требуется запорное сопло для предотвращения подтекания расплава.</Alert>
          )}
          <Alert severity="info" variant="outlined">
            Глубина выпаров не более <strong>{material.tooling.maxVentDepthMm.toLocaleString('ru-RU')} мм</strong>.
          </Alert>
          <Alert severity="info" variant="outlined">
            Рекомендуемый материал для чистки: <strong>{material.tooling.purgeMaterial}</strong>.
          </Alert>
          {material.alerts.map((alert, index) => (
            <Alert severity={alert.severity} key={`${material.id}-${index}`}>{alert.message}</Alert>
          ))}
        </Stack>
        <Box sx={{ mt: 1.5, p: 1.5, bgcolor: '#fff4eb', border: '1px solid #f2c7a7', borderRadius: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="overline" color="secondary.dark">Усадка материала</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Учитывать при проектировании и корректировке размеров</Typography>
          </Box>
          <Chip
            color="secondary"
            label={`${material.tooling.shrinkagePct[0]}–${material.tooling.shrinkagePct[1]}%`}
            sx={{ fontSize: '1rem', fontWeight: 850, height: 36 }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
