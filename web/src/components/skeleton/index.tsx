import { Skeleton as MuiSkeleton } from "@mui/material";

type SkeletonBlockProps = {
  className?: string;
  height?: number;
  width?: number | string;
};

export function SkeletonBlock({
  className,
  height = 18,
  width = "100%",
}: SkeletonBlockProps) {
  return (
    <MuiSkeleton
      animation="pulse"
      className={className}
      height={height}
      variant="rounded"
      width={width}
    />
  );
}
