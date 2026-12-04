import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Trophy } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDocumentLang } from "@/hooks/use-ui-lang";
import { api, type LeaderboardEntry, type ScoredGameId, type ScoredSide } from "@/lib/api";

type GameFilter = "all" | ScoredGameId;
type SideFilter = "all" | Extract<ScoredSide, "village" | "werewolves" | "tanner">;

export const Route = createFileRoute("/scores")({
  validateSearch: validateScoresSearch,
  head: () => ({
    meta: [
      { title: "Scores — Family Games" },
      { name: "description", content: "Family Games player rankings and match records." },
    ],
  }),
  component: Scores,
});

export function validateScoresSearch(search: Record<string, unknown>) {
  return {
    room:
      typeof search.room === "string" && /^[A-HJ-NP-Z2-9]{4}$/i.test(search.room)
        ? search.room.toUpperCase()
        : undefined,
  };
}

function Scores() {
  const { t, i18n } = useTranslation();
  const { room } = Route.useSearch();
  useDocumentLang(i18n.language);
  const [game, setGame] = useState<GameFilter>("all");
  const [side, setSide] = useState<SideFilter>("all");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    void api
      .leaderboard(game === "all" ? undefined : game, game === "werewolves" && side !== "all" ? side : undefined)
      .then((result) => {
        if (active) setEntries(result);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [game, side, t]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex items-center justify-between gap-4">
        <Button variant="ghost" asChild>
          {room ? (
            <Link to="/r/$code" params={{ code: room }}>
              <ArrowLeft className="me-2 h-4 w-4" />
              {t("scores.back")}
            </Link>
          ) : (
            <Link to="/">
              <ArrowLeft className="me-2 h-4 w-4" />
              {t("scores.back")}
            </Link>
          )}
        </Button>
      </header>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Trophy className="h-6 w-6 text-primary" />
            {t("scores.title")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium">
              {t("scores.gameFilter")}
              <select
                className="h-10 rounded-md border border-input bg-background px-3 font-normal"
                value={game}
                onChange={(event) => setGame(event.target.value as GameFilter)}
              >
                <option value="all">{t("scores.allGames")}</option>
                <option value="codenames">{t("games.codenames.name")}</option>
                <option value="werewolves">{t("games.werewolves.name")}</option>
              </select>
            </label>
            {game === "werewolves" && (
              <label className="grid gap-1.5 text-sm font-medium">
                {t("scores.sideFilter")}
                <select
                  className="h-10 rounded-md border border-input bg-background px-3 font-normal"
                  value={side}
                  onChange={(event) => setSide(event.target.value as SideFilter)}
                >
                  <option value="all">{t("scores.allSides")}</option>
                  <option value="village">{t("teams.village")}</option>
                  <option value="werewolves">{t("teams.werewolf")}</option>
                  <option value="tanner">{t("teams.tanner")}</option>
                </select>
              </label>
            )}
          </div>
          {loading ? (
            <p role="status" className="py-8 text-center text-muted-foreground">
              {t("scores.loading")}
            </p>
          ) : error ? (
            <p role="alert" className="py-8 text-center text-destructive">
              {t("scores.loadFailed")}
            </p>
          ) : entries.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              {t("scores.empty")}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("scores.rank")}</TableHead>
                  <TableHead>{t("scores.player")}</TableHead>
                  <TableHead className="text-center">{t("scores.wins")}</TableHead>
                  <TableHead className="text-center">{t("scores.losses")}</TableHead>
                  <TableHead className="text-center">{t("scores.gamesPlayed")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.username}>
                    <TableCell className="font-semibold">{entry.rank}</TableCell>
                    <TableCell className="font-medium">{entry.username}</TableCell>
                    <TableCell className="text-center">{entry.wins}</TableCell>
                    <TableCell className="text-center">{entry.losses}</TableCell>
                    <TableCell className="text-center">{entry.gamesPlayed}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
