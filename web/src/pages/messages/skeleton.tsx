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

type MessagesSkeletonProps = {
  showFilters?: boolean;
};

export function MessagesSkeleton({ showFilters = true }: MessagesSkeletonProps) {
  return (
    <Stack aria-label="Carregando mensagens" role="status" spacing={3}>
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
                <SkeletonBlock height={24} width={110} />
                <SkeletonBlock height={20} width="min(330px, 100%)" />
              </Stack>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                className="w-full md:w-auto"
              >
                <SkeletonBlock className="md:w-64" height={40} />
                <SkeletonBlock height={40} width="min(360px, 100%)" />
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}

      <TableContainer component={Paper} className="overflow-hidden">
        <Table aria-label="Carregando lista de mensagens">
          <TableHead>
            <TableRow>
              <TableCell>
                <SkeletonBlock height={20} width={74} />
              </TableCell>
              <TableCell>
                <SkeletonBlock height={20} width={94} />
              </TableCell>
              <TableCell>
                <SkeletonBlock height={20} width={52} />
              </TableCell>
              <TableCell>
                <SkeletonBlock height={20} width={42} />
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
                  <SkeletonBlock height={22} width="78%" />
                </TableCell>
                <TableCell>
                  <SkeletonBlock height={22} width="70%" />
                </TableCell>
                <TableCell>
                  <SkeletonBlock height={24} width={86} />
                </TableCell>
                <TableCell>
                  <SkeletonBlock height={22} width={118} />
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <SkeletonBlock height={40} width={40} />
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
