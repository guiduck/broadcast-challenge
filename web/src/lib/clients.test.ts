import {
  clientSetupErrorMessage,
  firestoreDatabaseMissingMessage,
  getClientSetupErrorMessage,
} from "./clients";

describe("getClientSetupErrorMessage", () => {
  it("returns a specific message when the default Firestore database is missing", () => {
    const error = new Error(
      "Firestore (12.13.0): Database '(default)' not found. Please check your project configuration.",
    );

    expect(getClientSetupErrorMessage(error)).toBe(
      firestoreDatabaseMissingMessage,
    );
  });

  it("returns a generic setup message for other client preparation errors", () => {
    expect(getClientSetupErrorMessage(new Error("permission-denied"))).toBe(
      clientSetupErrorMessage,
    );
  });
});
