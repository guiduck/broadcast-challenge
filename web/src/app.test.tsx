import { render, screen } from "@testing-library/react";
import { App } from "./app";

describe("App", () => {
  it("renders the personal landing page in Portuguese", () => {
    window.history.pushState({}, "", "/");

    render(<App />);

    expect(screen.getByRole("heading", { name: /olá, eu sou guilherme/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /entrar no broadcast hub/i })).toBeInTheDocument();
  });
});
