import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { FlipCard } from "@/components/FlipCard";
import { PlayerAvatar } from "@/components/Avatar";
import type { Player, WerewolvesPrompt } from "@/lib/protocol";
import { RoleBack, RoleFace } from "./RoleCard";
import { cn } from "@/lib/utils";

const DEFAULT_MAX: Record<string, number> = { sentinel: 1, seer: 2, troublemaker: 2, robber: 1, witch: 1, drunk: 1, doppelganger: 1, werewolf: 1 };

export function NightPrompt({ prompt, myRole, players, meId, onSubmit }: {
  prompt: WerewolvesPrompt; myRole?: string | undefined; players: Player[]; meId: string | null; onSubmit: (targets: string[], direction?: "left" | "right") => void;
}) {
  const { t, i18n } = useTranslation();
  const [sel, setSel] = useState<string[]>([]);
  const opts = prompt.options;
  const selectablePlayers = (opts?.players ?? []).map((id) => players.find((p) => p.id === id)).filter(Boolean) as Player[];
  const centers = Array.from({ length: opts?.center ?? 0 }, (_, i) => `center-${i}`);
  const max = opts?.max ?? DEFAULT_MAX[prompt.kind] ?? 1;
  const min = opts?.min ?? 1;
  const witchExchange = prompt.kind === "witch" && prompt.step === "exchange";
  const witchPeekedCard = witchExchange
    ? prompt.reveal?.find((card) => card.target.startsWith("center-"))
    : undefined;
  const investigatorPeekedCards = prompt.kind === "paranormalinvestigator" ? prompt.reveal ?? [] : [];
  const investigatorDone =
    prompt.kind === "paranormalinvestigator" &&
    (prompt.step === "done" || prompt.step === "transformed");
  const witchPeekedCenter = witchPeekedCard
    ? Number(witchPeekedCard.target.slice("center-".length)) + 1
    : undefined;
  const directions = opts?.directions ?? [];
  const isCenter = (s: string) => s.startsWith("center-");
  const toggle = (id: string) => setSel((s) => {
    if (s.includes(id)) return s.filter((x) => x !== id);
    // Seer: one player OR two center cards — don't mix.
    const base = s.length && isCenter(s[0]!) !== isCenter(id) ? [] : s;
    const limit = prompt.kind === "seer" && !isCenter(id) ? 1 : max;
    return [...base, id].slice(-limit);
  });
  const resultFor = (id: string) =>
    prompt.reveal?.find((r) => r.target === id)?.role ?? prompt.result?.find((r) => r.target === id)?.role;
  const hasChoices = selectablePlayers.length + centers.length + directions.length > 0;
  const promptKey =
    prompt.kind === "villageidiot" && prompt.step === "done"
      ? "villageidiotDone"
      : prompt.kind === "witch"
        ? prompt.step === "exchange"
          ? "witchExchange"
          : prompt.step === "done"
            ? "witchDone"
            : "witchPeek"
        : prompt.kind === "paranormalinvestigator"
          ? prompt.step === "second"
            ? "paranormalInvestigatorAgain"
            : prompt.step === "transformed"
              ? "paranormalInvestigatorTransformed"
              : prompt.step === "done"
                ? "paranormalInvestigatorDone"
                : "paranormalInvestigator"
        : i18n.exists(`werewolves.prompt.${prompt.kind}`)
          ? prompt.kind
          : "generic";

  return (
    <div className="flex flex-col items-center gap-5">
      {myRole && <div className="h-44 w-32"><RoleFace role={myRole} compact /></div>}
      <h2 className="text-2xl font-bold text-moon">{t("werewolves.yourTurn")}</h2>
      <p className="max-w-xs text-center text-muted-foreground">{t(`werewolves.prompt.${promptKey}`)}</p>
      {witchPeekedCard && (
        <section
          aria-labelledby="witch-peeked-card-title"
          aria-live="polite"
          className="flex w-full flex-col items-center gap-3 rounded-2xl border border-moon/40 bg-card p-4"
        >
          <h3 id="witch-peeked-card-title" className="text-center font-semibold">
            {t("werewolves.witchPeekedCard", { n: witchPeekedCenter })}
          </h3>
          <div className="h-64 w-48">
            <RoleFace role={witchPeekedCard.role} />
          </div>
        </section>
      )}
      {investigatorPeekedCards.length > 0 && (
        <section
          aria-labelledby="paranormal-investigator-peeked-title"
          aria-live="polite"
          className="flex w-full flex-col items-center gap-3 rounded-2xl border border-moon/40 bg-card p-4"
        >
          <h3 id="paranormal-investigator-peeked-title" className="text-center font-semibold">
            {t("werewolves.paranormalInvestigatorPeeked")}
          </h3>
          <div className="flex flex-wrap justify-center gap-3">
            {investigatorPeekedCards.map(({ target, role }) => (
              <div key={target} className="flex flex-col items-center gap-2">
                <span className="text-sm font-medium">
                  <bdi>{players.find((player) => player.id === target)?.name ?? target}</bdi>
                </span>
                <div className="h-52 w-36">
                  <RoleFace role={role} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {prompt.info && prompt.info.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-2">
          {prompt.info.map((id) => <li key={id} className="rounded-full bg-card px-3 py-1 font-semibold"><bdi>{players.find((p) => p.id === id)?.name ?? id}</bdi></li>)}
        </ul>
      )}
      {directions.length > 0 && !prompt.result && (
        <div className="grid w-full grid-cols-2 gap-3">
          {directions.map((direction) => (
            <Button
              key={direction}
              variant="moon"
              size="touch"
              className="h-auto min-h-12 whitespace-normal px-2 py-2 text-xs leading-tight"
              onClick={() => onSubmit([], direction)}
            >
              {t(`werewolves.${direction === "left" ? "shiftLeft" : "shiftRight"}`)}
            </Button>
          ))}
        </div>
      )}
      {selectablePlayers.length > 0 && (
        <div className="grid w-full grid-cols-3 gap-2">
          {selectablePlayers.filter((p) =>
            p.id !== meId ||
            prompt.kind === "sentinel" ||
            witchExchange ||
            prompt.kind === "insomniac" ||
            prompt.result?.some((result) => result.target === p.id),
          ).map((p) => {
            const r = resultFor(p.id);
            return (
              <button key={p.id} disabled={!!prompt.result} onClick={() => toggle(p.id)}
                className={cn("flex flex-col items-center gap-1 rounded-2xl p-2 transition", sel.includes(p.id) ? "bg-moon text-moon-foreground" : "bg-card")}>
                {r ? <div className="h-24 w-18"><RoleFace role={r} compact /></div> : <PlayerAvatar id={p.id} name={p.name} />}
                <span className="w-full truncate text-sm font-medium"><bdi>{p.name}</bdi></span>
              </button>
            );
          })}
        </div>
      )}
      {centers.length > 0 && (
        <div className="flex gap-3">
          {centers.map((c, i) => {
            const r = resultFor(c);
            return (
              <button
                key={c}
                disabled={!!prompt.result || witchExchange || prompt.step === "done"}
                onClick={() => toggle(c)}
                className={cn("h-28 w-20 rounded-3xl transition", sel.includes(c) && "ring-4 ring-moon")}
              >
                <FlipCard flipped={!!r} className="h-full w-full" front={<RoleBack label={t("werewolves.center", { n: i + 1 })} />} back={r ? <RoleFace role={r} compact /> : null} />
              </button>
            );
          })}
        </div>
      )}
      {!prompt.result && !investigatorDone && hasChoices && directions.length === 0 && (
        <Button variant="moon" size="xl" disabled={sel.length < min} onClick={() => onSubmit(sel)}>
          {prompt.kind === "paranormalinvestigator" && sel.length === 0
            ? t("werewolves.stopInvestigating")
            : t("common.confirm")}
        </Button>
      )}
      {!prompt.result && !investigatorDone && !hasChoices && (
        <Button
          variant="moon"
          size="xl"
          onClick={() => onSubmit([])}
        >
          {prompt.kind === "paranormalinvestigator"
            ? t("werewolves.stopInvestigating")
            : t("werewolves.gotIt")}
        </Button>
      )}
    </div>
  );
}
