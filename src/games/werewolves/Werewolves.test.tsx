import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "@/i18n";
import { Werewolves } from "./Werewolves";
import type {
  RoomState,
  WerewolvesAuditLog,
  WerewolvesView,
} from "@/lib/protocol";

const auditLog: WerewolvesAuditLog = {
  formatVersion: 1,
  game: "werewolves",
  startedAt: 1_000,
  endedAt: 2_000,
  players: [{ id: "p1", name: "One" }],
  initialDeal: {
    playerCards: { p1: "villager" },
    centerCards: ["werewolf", "werewolf", "tanner"],
  },
  events: [],
};

const room: RoomState = {
  code: "ABCD",
  hostId: "p1",
  phase: "playing",
  game: "werewolves",
  options: { lang: "en" },
  players: [{ id: "p1", name: "One", connected: true }],
};

const view: WerewolvesView = {
  phase: "result",
  lang: "en",
  result: {
    roles: { p1: "villager" },
    votes: {},
    dead: [],
    winners: ["village"],
  },
  auditLog,
};

describe("Werewolves audit log download", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("lets the host download the completed game's audit log", () => {
    const createObjectURL = vi.fn(() => "blob:audit-log");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
    let downloadName = "";
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      downloadName = this.download;
    });

    render(
      <Werewolves
        view={view}
        sendEvent={vi.fn()}
        room={room}
        meId="p1"
        isHost
        backToLobby={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Download game log" }));

    expect(createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
    expect(downloadName).toMatch(/^werewolves-ABCD-/);
  });

  it("does not show the audit download to other players", () => {
    render(
      <Werewolves
        view={view}
        sendEvent={vi.fn()}
        room={room}
        meId="p1"
        isHost={false}
        backToLobby={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Download game log" }),
    ).not.toBeInTheDocument();
  });
});
