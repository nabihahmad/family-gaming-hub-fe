import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { RoleId } from "@/lib/protocol";
import { RoleFace } from "./RoleCard";

export function AvailableRoles({
  roles,
}: {
  roles: { role: RoleId; count: number }[];
}) {
  const { t } = useTranslation();
  const [selectedRole, setSelectedRole] = useState<RoleId | null>(null);

  if (!roles.length) return null;

  const selectedName = selectedRole
    ? t(`roles.${selectedRole}.name`)
    : undefined;
  const selectedDescription = selectedRole
    ? t(`roles.${selectedRole}.description`)
    : undefined;

  return (
    <>
      <div className="flex w-full flex-wrap justify-center gap-2">
        {roles.map(({ role, count }) => {
          const name = t(`roles.${role}.name`);
          const label = count > 1 ? `${name} (${count})` : name;
          return (
            <div
              key={role}
              className="relative h-10 w-10"
              title={label}
            >
              <button
                type="button"
                aria-label={t("werewolves.viewRole", { role: label })}
                aria-haspopup="dialog"
                onClick={() => setSelectedRole(role)}
                className="h-full w-full rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moon focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <img
                  src={`/roles/${role}.webp`}
                  alt=""
                  className="h-full w-full rounded-full border-2 border-moon/50 object-cover shadow"
                />
              </button>
              {count > 1 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-moon px-1 text-[10px] font-bold text-background shadow"
                >
                  {count}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <Dialog
        open={selectedRole !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedRole(null);
        }}
      >
        <DialogContent className="max-w-sm p-4">
          {selectedRole && (
            <>
              <DialogTitle className="sr-only">{selectedName}</DialogTitle>
              <DialogDescription className="sr-only">
                {selectedDescription}
              </DialogDescription>
              <div className="mx-auto h-[min(70vh,34rem)] w-64 max-w-full">
                <RoleFace role={selectedRole} />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
