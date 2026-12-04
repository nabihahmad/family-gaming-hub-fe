import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "@/i18n";
import { ScoreDecision } from "./common";

describe("ScoreDecision", () => {
  it("lets the host record or ignore a pending result", () => {
    const sendEvent = vi.fn();
    render(
      <ScoreDecision status="pending" isHost sendEvent={sendEvent} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Record score" }));
    fireEvent.click(screen.getByRole("button", { name: "Ignore score" }));

    expect(sendEvent).toHaveBeenNthCalledWith(1, "record_score");
    expect(sendEvent).toHaveBeenNthCalledWith(2, "ignore_score");
  });

  it("does not offer decisions to other players", () => {
    render(
      <ScoreDecision status="pending" isHost={false} sendEvent={vi.fn()} />,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(
      screen.getByText("Waiting for the admin to choose whether to record this result."),
    ).toBeInTheDocument();
  });
});
