import { RotateCcw, RotateCw, UsersRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Player } from "@/lib/protocol";

type Direction = "left" | "right";

function point(angle: number, radius: number) {
  return {
    x: 50 + radius * Math.cos(angle),
    y: 50 + radius * Math.sin(angle),
  };
}

function ShiftDiagram({
  players,
  direction,
}: {
  players: Player[];
  direction: Direction;
}) {
  const { t } = useTranslation();
  const step = direction === "right" ? 1 : -1;
  const Icon = direction === "right" ? RotateCw : RotateCcw;
  const markerId = `village-idiot-${direction}-arrow`;

  return (
    <section className="flex min-w-0 flex-col items-center gap-2 rounded-2xl bg-card p-3">
      <h3 className="text-center text-sm font-semibold">
        {t(
          direction === "left"
            ? "werewolves.shiftLeft"
            : "werewolves.shiftRight",
        )}
      </h3>
      <div className="relative aspect-square w-full max-w-[20rem]" dir="ltr">
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full overflow-visible text-moon"
          viewBox="0 0 100 100"
        >
          <defs>
            <marker
              id={markerId}
              markerWidth="4"
              markerHeight="4"
              refX="3.5"
              refY="2"
              orient="auto"
              viewBox="0 0 4 4"
            >
              <path d="M0,0 L4,2 L0,4 Z" fill="currentColor" />
            </marker>
          </defs>
          {players.map((player, index) => {
            const destination =
              (index + step + players.length) % players.length;
            const start = point(
              (2 * Math.PI * index) / players.length - Math.PI / 2,
              43,
            );
            const end = point(
              (2 * Math.PI * destination) / players.length - Math.PI / 2,
              43,
            );
            return (
              <path
                key={`${player.id}-flow`}
                d={`M ${start.x} ${start.y} A 43 43 0 0 ${direction === "right" ? 1 : 0} ${end.x} ${end.y}`}
                fill="none"
                markerEnd={`url(#${markerId})`}
                stroke="currentColor"
                strokeWidth="1.5"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center text-muted-foreground">
          <Icon aria-hidden="true" className="h-7 w-7 text-moon" />
          <span className="max-w-20 text-[10px] leading-tight">
            {t("werewolves.cardFlow")}
          </span>
        </div>
        <ol
          aria-label={t("werewolves.seatingOrder")}
          className="absolute inset-0 m-0 list-none p-0"
        >
          {players.map((player, index) => {
            const position = point(
              (2 * Math.PI * index) / players.length - Math.PI / 2,
              31,
            );
            return (
              <li
                key={player.id}
                aria-label={t("werewolves.seatPosition", {
                  number: index + 1,
                  name: player.name,
                })}
                className="absolute flex h-8 w-[3.75rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full border border-moon/40 bg-background px-1 text-center text-[10px] font-medium shadow-sm"
                style={{ left: `${position.x}%`, top: `${position.y}%` }}
                title={player.name}
              >
                <bdi className="block w-full truncate">{player.name}</bdi>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function VillageIdiotSeatingDialog({ players }: { players: Player[] }) {
  const { t, i18n } = useTranslation();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={t("werewolves.seatingGuide")}
        >
          <UsersRound aria-hidden="true" />
          {t("werewolves.seatingGuide")}
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-h-[90dvh] max-w-3xl overflow-y-auto"
        dir={i18n.language === "ar" ? "rtl" : "ltr"}
      >
        <DialogHeader>
          <DialogTitle className="text-center">
            {t("werewolves.seatingGuideTitle")}
          </DialogTitle>
          <DialogDescription className="text-center">
            {t("werewolves.seatingGuideDescription")}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 md:grid-cols-2">
          <ShiftDiagram players={players} direction="left" />
          <ShiftDiagram players={players} direction="right" />
        </div>
        <p className="text-center text-xs text-muted-foreground">
          {t("werewolves.seatingGuideExceptions")}
        </p>
      </DialogContent>
    </Dialog>
  );
}
