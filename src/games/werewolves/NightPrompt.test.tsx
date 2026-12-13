import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "@/i18n";
import { NightPrompt } from "./NightPrompt";

describe("NightPrompt", () => {
  it("prominently shows the Witch's peeked center role before she chooses a player", () => {
    const onSubmit = vi.fn();
    render(
      <NightPrompt
        prompt={{
          kind: "witch",
          step: "exchange",
          options: { center: 3, players: ["p1", "p2"], min: 1, max: 1 },
          reveal: [{ target: "center-1", role: "seer" }],
        }}
        myRole="witch"
        players={[
          { id: "p1", name: "One", connected: true },
          { id: "p2", name: "Witch", connected: true },
        ]}
        meId="p2"
        onSubmit={onSubmit}
      />,
    );

    const peekedCard = screen.getByRole("region", {
      name: "You peeked at center 2",
    });
    expect(
      within(peekedCard).getByRole("heading", {
        name: "You peeked at center 2",
      }),
    ).toBeInTheDocument();
    expect(within(peekedCard).getByAltText("Seer")).toBeInTheDocument();
    expect(
      within(peekedCard).getByText("See one player's card or two center cards."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /One$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onSubmit).toHaveBeenCalledWith(["p1"]);
  });

  it("does not display peek results in another role's prompt", () => {
    render(
      <NightPrompt
        prompt={{
          kind: "seer",
          options: { center: 3, players: ["p1"], min: 1, max: 2 },
        }}
        myRole="seer"
        players={[{ id: "p1", name: "One", connected: true }]}
        meId="p1"
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.queryByRole("heading", { name: /peeked at center/i })).toBeNull();
    expect(within(screen.getByRole("button", { name: /center 1/i })).getByText("Center 1")).toBeInTheDocument();
  });

  it("shows prior Paranormal Investigator discoveries while offering a second inspection", () => {
    const onSubmit = vi.fn();
    render(
      <NightPrompt
        prompt={{
          kind: "paranormalinvestigator",
          step: "second",
          options: { players: ["p3"], min: 0, max: 1 },
          reveal: [{ target: "p2", role: "villager" }],
        }}
        myRole="paranormalinvestigator"
        players={[
          { id: "p2", name: "Two", connected: true },
          { id: "p3", name: "Three", connected: true },
        ]}
        meId="p1"
        onSubmit={onSubmit}
      />,
    );

    const discoveries = screen.getByRole("region", {
      name: "Cards you inspected",
    });
    expect(within(discoveries).getByText("Two")).toBeInTheDocument();
    expect(within(discoveries).getByAltText("Villager")).toBeInTheDocument();
    expect(
      screen.getByText("That card was not a Werewolf or Tanner. Inspect one more player or stop."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Three$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onSubmit).toHaveBeenCalledWith(["p3"]);
  });

  it("lets the Paranormal Investigator stop without selecting a player", () => {
    const onSubmit = vi.fn();
    render(
      <NightPrompt
        prompt={{
          kind: "paranormalinvestigator",
          step: "first",
          options: { players: ["p2"], min: 0, max: 1 },
        }}
        myRole="paranormalinvestigator"
        players={[{ id: "p2", name: "Two", connected: true }]}
        meId="p1"
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Stop investigating" }));
    expect(onSubmit).toHaveBeenCalledWith([]);
  });
});
