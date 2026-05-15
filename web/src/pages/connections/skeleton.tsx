import { Card, CardContent, Stack } from "@mui/material";
import { SkeletonBlock } from "../../components/skeleton";

export function ConnectionsSkeleton() {
  return (
    <Stack aria-label="Carregando conexões" role="status" spacing={1.5}>
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index} className="overflow-hidden">
          <CardContent className="flex min-h-[88px] items-center justify-between gap-4">
            <Stack spacing={0.75} className="min-w-0 flex-1">
              <SkeletonBlock height={28} width="38%" />
              <SkeletonBlock height={20} width="22%" />
            </Stack>
            <Stack direction="row" spacing={1}>
              <SkeletonBlock height={40} width={40} />
              <SkeletonBlock height={40} width={40} />
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
