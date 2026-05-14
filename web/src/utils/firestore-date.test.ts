import { describe, expect, it } from "vitest";
import { toDate } from "./firestore-date";

describe("toDate", () => {
  it("returns null for empty values", () => {
    expect(toDate(null)).toBeNull();
    expect(toDate(undefined)).toBeNull();
  });

  it("keeps Date values unchanged", () => {
    const date = new Date("2026-05-14T12:00:00.000Z");

    expect(toDate(date)).toBe(date);
  });

  it("maps Firestore timestamp-like values", () => {
    const date = new Date("2026-05-14T12:00:00.000Z");

    expect(toDate({ toDate: () => date })).toBe(date);
  });
});
