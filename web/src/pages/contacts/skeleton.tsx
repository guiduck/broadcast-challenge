import {
  Card,
  CardContent,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { SkeletonBlock } from "../../components/skeleton";

const rows = Array.from({ length: 5 });

type ContactsSkeletonProps = {
  showFilters?: boolean;
};

export function ContactsSkeleton({ showFilters = true }: ContactsSkeletonProps) {
  return (
    <Stack aria-label="Carregando contatos" role="status" spacing={3}>
      {showFilters && (
        <Card className="overflow-hidden">
          <CardContent>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              alignItems={{ xs: "stretch", md: "center" }}
              justifyContent="space-between"
            >
              <Stack spacing={0.75} className="min-w-0 flex-1">
                <SkeletonBlock height={24} width={90} />
                <SkeletonBlock height={20} width="min(330px, 100%)" />
              </Stack>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                className="w-full md:w-auto"
              >
                <SkeletonBlock className="md:w-72" height={40} />
                <SkeletonBlock className="md:w-64" height={40} />
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}

      <TableContainer component={Paper} className="overflow-hidden">
        <Table aria-label="Carregando lista de contatos">
          <TableHead>
            <TableRow>
              <TableCell>
                <SkeletonBlock height={20} width={48} />
              </TableCell>
              <TableCell>
                <SkeletonBlock height={20} width={66} />
              </TableCell>
              <TableCell>
                <SkeletonBlock height={20} width={64} />
              </TableCell>
              <TableCell align="right">
                <SkeletonBlock height={20} width={48} />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((_, index) => (
              <TableRow key={index} className="h-[73px]">
                <TableCell>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <SkeletonBlock height={40} width={40} />
                    <Stack spacing={0.75}>
                      <SkeletonBlock height={22} width={140} />
                      <SkeletonBlock height={16} width={78} />
                    </Stack>
                  </Stack>
                </TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <SkeletonBlock height={20} width={20} />
                    <SkeletonBlock height={22} width={132} />
                  </Stack>
                </TableCell>
                <TableCell>
                  <SkeletonBlock height={22} width={120} />
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <SkeletonBlock height={40} width={40} />
                    <SkeletonBlock height={40} width={40} />
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}
