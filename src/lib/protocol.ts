export type GameId = "codenames" | "imposter" | "werewolves";
export type Lang = "en" | "ar";
export const GAME_IDS: GameId[] = ["codenames", "imposter", "werewolves"];

export interface Player {
  id: string;
  name: string;
  connected: boolean;
}

export interface GameOptions {
  lang: Lang;
  packs?: string[] | undefined;
  imposters?: number | undefined;
  roles?: string[] | undefined;
  nightDiscoveries?: boolean | undefined;
}

export interface RoomState {
  code: string;
  hostId: string;
  phase: "lobby" | "playing";
  game?: GameId | undefined;
  options?: GameOptions | undefined;
  scoreStatus?: "pending" | "recorded" | "ignored" | undefined;
  players: Player[];
}

export interface Pack {
  id: string;
  name: string;
  count: number;
}

export type Team = "red" | "blue";
export type CardColor = "red" | "blue" | "neutral" | "assassin";

export interface CodenamesView {
  phase: "setup" | "playing" | "finished";
  lang: Lang;
  teams: {
    red: string[];
    blue: string[];
    spymasters: { red?: string | undefined; blue?: string | undefined };
  };
  myTeam?: Team | undefined;
  isSpymaster: boolean;
  board: { word: string; revealed: boolean; color?: CardColor | undefined }[];
  turn: Team;
  endsAt?: number | undefined;
  remaining: { red: number; blue: number };
  clueLog: { team: Team; text: string; number: number }[];
  clue?: { team: Team; text: string; number: number } | undefined;
  guessesMade?: number | undefined;
  winner?: Team | undefined;
}

export interface ImposterView {
  phase: "reveal" | "discussion" | "result";
  lang: Lang;
  isImposter: boolean;
  word?: string | undefined;
  hint?: string | undefined;
  readyCount: number;
  totalPlayers: number;
  iAmReady: boolean;
  result?: { imposters: string[]; word: string } | undefined;
}

export const ROLE_IDS = [
  "sentinel",
  "doppelganger",
  "werewolf",
  "dreamwerewolf",
  "minion",
  "mason",
  "seer",
  "paranormalinvestigator",
  "robber",
  "witch",
  "alphawolf",
  "mysticwolf",
  "troublemaker",
  "villageidiot",
  "drunk",
  "insomniac",
  "villager",
  "hunter",
  "bodyguard",
  "tanner",
] as const;
export type RoleId = (typeof ROLE_IDS)[number];

/** Provisional: the backend will finalize this type. Every field is optional on purpose. */
export interface WerewolvesPrompt {
  kind: string;
  step?: "peek" | "exchange" | "first" | "second" | "transformed" | "done" | undefined;
  options?: {
    players?: string[] | undefined;
    center?: number | undefined;
    min?: number | undefined;
    max?: number | undefined;
    directions?: ("left" | "right")[] | undefined;
  };
  reveal?: { target: string; role: string }[] | undefined;
  result?: { target: string; role: string }[] | undefined;
  info?: string[] | undefined;
}
export interface WerewolvesPrivateResult {
  kind: RoleId;
  cards: { target: string; role: RoleId }[];
}
export interface WerewolvesAuditLog {
  formatVersion: 1;
  game: "werewolves";
  startedAt: number;
  endedAt?: number;
  players: { id: string; name: string }[];
  initialDeal: {
    playerCards: Record<string, RoleId>;
    centerCards: RoleId[];
    alphaBonusCard?: RoleId;
  };
  events: {
    at: number;
    phase: "night" | "vote" | "result";
    action: string;
    actorId?: string;
    role?: RoleId;
    actorInitialRole?: RoleId;
    targets?: string[];
    targetId?: string;
    direction?: "left" | "right";
    revealed?: { targetId: string; role: RoleId }[];
    observed?: { playerId: string; role: RoleId }[];
    changes?: {
      location:
        | { kind: "player"; id: string }
        | { kind: "center"; index: number }
        | { kind: "alpha_bonus" };
      from: RoleId;
      to: RoleId;
    }[];
    reason?: string;
    votes?: Record<string, string>;
    voteCounts?: Record<string, number>;
    finalPlayerCards?: Record<string, RoleId>;
    finalCenterCards?: RoleId[];
    finalAlphaBonusCard?: RoleId;
    dead?: string[];
    winners?: ("village" | "werewolf" | "tanner")[];
    protectedTarget?: string;
  }[];
}
export interface WerewolvesView {
  phase: "role_reveal" | "night" | "day" | "vote" | "result";
  lang: Lang;
  myRole?: string | undefined;
  acked?: boolean | undefined;
  prompt?: WerewolvesPrompt | undefined;
  privateResults?: WerewolvesPrivateResult[] | undefined;
  availableRoles?: { role: RoleId; count: number }[] | undefined;
  endsAt?: number | undefined;
  myVote?: string | undefined;
  votedCount?: number | undefined;
  totalPlayers?: number | undefined;
  result?: {
    roles: Record<string, string>;
    votes?: Record<string, string> | undefined;
    dead: string[];
    winners: string[];
    protectedTarget?: string | undefined;
  };
  auditLog?: WerewolvesAuditLog | undefined;
}

export type GameView =
  | { game: "codenames"; view: CodenamesView }
  | { game: "imposter"; view: ImposterView }
  | { game: "werewolves"; view: WerewolvesView };

export type ClientMessage =
  | {
      type: "join";
      payload: {
        roomCode: string;
        name: string;
        accessToken: string;
        playerId?: string | undefined;
        token?: string | undefined;
      };
    }
  | { type: "select_game"; payload: { game: GameId; options: GameOptions } }
  | { type: "start_game"; payload: Record<string, never> }
  | { type: "game_event"; payload: { name: string; data?: object | undefined } }
  | { type: "back_to_lobby"; payload: Record<string, never> }
  | { type: "ping"; payload: Record<string, never> };

export type ServerMessage =
  | {
      type: "joined";
      payload: { playerId: string; token: string; roomCode: string };
    }
  | { type: "room_state"; payload: RoomState }
  | { type: "game_view"; payload: GameView }
  | { type: "error"; payload: { code: string; message: string } }
  | { type: "pong"; payload: Record<string, never> };

export type SendEvent = (name: string, data?: object) => void | undefined;
