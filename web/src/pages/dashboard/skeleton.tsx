import { Card, CardContent, Grid, Stack } from "@mui/material";
import { SkeletonBlock } from "../../components/skeleton";

const summaryCards = Array.from({ length: 3 });

export function DashboardSkeleton() {
  return (
    <Stack aria-label="Carregando resumo do dashboard" role="status" spacing={3}>
      <Grid container spacing={2}>
        {summaryCards.map((_, index) => (
          <Grid key={index} size={{ xs: 12, md: 4 }}>
            <Card className="h-full">
              <CardContent className="min-h-[154px]">
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between">
                    <SkeletonBlock height={22} width={112} />
                    <SkeletonBlock height={40} width={40} />
                  </Stack>
                  <SkeletonBlock height={44} width={88} />
                  <SkeletonBlock height={20} width="78%" />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Card>
        <CardContent className="min-h-[152px]">
          <Stack spacing={1.5}>
            <SkeletonBlock height={24} width={180} />
            <SkeletonBlock height={18} width="64%" />
            <SkeletonBlock height={18} width="48%" />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
