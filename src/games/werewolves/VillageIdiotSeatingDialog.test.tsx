import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "@/i18n";
import { VillageIdiotSeatingDialog } from "./VillageIdiotSeatingDialog";

describe("VillageIdiotSeatingDialog", () => {
  it("shows both possible directions with room players in order", () => {
    render(
      <VillageIdiotSeatingDialog
        players={[
          { id: "p1", name: "One", connected: true },
          { id: "p2", name: "Two", connected: false },
          { id: "p3", name: "Three", connected: true },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Seating guide" }));

    expect(
      screen.getByRole("heading", {
        name: "Possible Village Idiot card shifts",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Shift cards left (counterclockwise)",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Shift cards right (clockwise)" }),
    ).toBeInTheDocument();

    const seatingLists = screen.getAllByRole("list", {
      name: "Player seating order",
    });
    expect(seatingLists).toHaveLength(2);
    for (const list of seatingLists) {
      expect(
        within(list)
          .getAllByRole("listitem")
          .map((seat) => seat.textContent),
      ).toEqual(["One", "Two", "Three"]);
    }
    expect(
      screen.getByText(/not which direction was chosen/),
    ).toBeInTheDocument();
  });
});
