import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "@/i18n";
import { AvailableRoles } from "./AvailableRoles";

describe("AvailableRoles", () => {
  it("opens the selected role card with its name and power", () => {
    render(
      <AvailableRoles
        roles={[
          { role: "sentinel", count: 1 },
          { role: "werewolf", count: 2 },
        ]}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "View Sentinel role card" }),
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAccessibleName("Sentinel");
    expect(within(dialog).getByText("Sentinel", { selector: "p" })).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "Place a token on a player's card. No one can reveal or change it this night.",
        { selector: "p.text-sm.opacity-80" },
      ),
    ).toBeInTheDocument();
  });

  it("keeps duplicate role counts and provides a named button", () => {
    render(<AvailableRoles roles={[{ role: "werewolf", count: 2 }]} />);

    expect(
      screen.getByRole("button", { name: "View Werewolf (2) role card" }),
    ).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });
});
