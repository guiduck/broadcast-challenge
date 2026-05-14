export type TimestampLike =
  | Date
  | {
      toDate: () => Date;
    }
  | null
  | undefined;

export function toDate(value: TimestampLike): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if ("toDate" in value && typeof value.toDate === "function") {
    return value.toDate();
  }

  return null;
}
