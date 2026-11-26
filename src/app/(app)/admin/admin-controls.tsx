"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Check, Crown, ShieldCheck, UserMinus, X } from "@/components/ui/icons";
import { reviewRequest, setModerator } from "@/app/actions/clubs";
import { setUserRole } from "@/app/actions/department";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger } from "@/components/ui/dropdown";
import { ADMIN_TITLES } from "@/lib/constants";
import type { ActionResult } from "@/lib/types";

function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionResult>) =>
    new Promise<void>((resolve) =>
      start(async () => {
        const r = await fn();
        if (r.ok) {
          toast.success(r.message);
          router.refresh();
        } else toast.error(r.error);
        resolve();
      }),
    );
  return { pending, run };
}

export function RequestActions({ id, name }: { id: string; name: string }) {
  const { pending, run } = useRun();
  return (
    <div className="flex gap-2">
      <ConfirmDialog
        trigger={<Button size="sm" variant="secondary" disabled={pending}><X /> Reject</Button>}
        title={`Reject "${name}"?`}
        description="The student will be notified that their request was declined."
        confirmLabel="Reject"
        onConfirm={() => run(() => reviewRequest(id, false))}
      />
      <Button size="sm" variant="accent" disabled={pending} onClick={() => run(() => reviewRequest(id, true))}>
        {pending ? <Spinner /> : <Check />} Approve
      </Button>
    </div>
  );
}

type UserOption = { id: string; full_name: string; roll_number: string };
type ClubOption = { id: string; name: string };

/** Pick a club and any student to make them its moderator (they're added as a member if needed). */
export function AssignModerator({ clubs, users, defaultClubId }: { clubs: ClubOption[]; users: UserOption[]; defaultClubId?: string }) {
  const { pending, run } = useRun();
  const [clubId, setClubId] = useState(defaultClubId ?? clubs[0]?.id ?? "");
  const [q, setQ] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? users.filter((u) => u.full_name.toLowerCase().includes(t) || u.roll_number.toLowerCase().includes(t)).slice(0, 6) : [];
  }, [q, users]);
  const chosen = users.find((u) => u.id === userId);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[200px_1fr_auto] sm:items-start">
      {!defaultClubId && (
        <select value={clubId} onChange={(e) => setClubId(e.target.value)} className="field" aria-label="Club">
          {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      )}
      <div className={defaultClubId ? "sm:col-span-2" : undefined}>
        {chosen ? (
          <div className="flex h-[46px] items-center gap-2.5 rounded-full border border-accent bg-surface px-3">
            <Avatar id={chosen.id} name={chosen.full_name} size={26} />
            <span className="flex-1 truncate text-sm font-semibold">{chosen.full_name} <span className="font-normal text-muted">· {chosen.roll_number}</span></span>
            <button onClick={() => setUserId(null)} className="text-muted hover:text-ink" aria-label="Clear selection"><X className="size-4" /></button>
          </div>
        ) : (
          <div className="relative">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a student by name or roll number…" className="field" aria-label="Search student" />
            {matches.length > 0 && (
              <ul className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-[20px] bg-surface p-1 ring-1 ring-line-strong">
                {matches.map((u) => (
                  <li key={u.id}>
                    <button onClick={() => { setUserId(u.id); setQ(""); }} className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left text-sm hover:bg-surface-3">
                      <Avatar id={u.id} name={u.full_name} size={26} /> <span className="font-medium">{u.full_name}</span> <span className="text-muted">{u.roll_number}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      <Button
        variant="primary"
        className="h-[46px]"
        disabled={!userId || !clubId || pending}
        onClick={() => run(() => setModerator(clubId, userId!, true)).then(() => setUserId(null))}
      >
        {pending ? <Spinner /> : <ShieldCheck />} Assign
      </Button>
    </div>
  );
}

export function RemoveModerator({ clubId, userId, name, clubName }: { clubId: string; userId: string; name: string; clubName: string }) {
  const { run } = useRun();
  return (
    <ConfirmDialog
      trigger={<button className="grid size-8 place-items-center rounded-full text-muted hover:bg-danger-soft hover:text-danger" aria-label={`Remove ${name} as moderator`}><UserMinus className="size-4" /></button>}
      title={`Remove ${name} as moderator?`}
      description={`They'll stay a member of ${clubName} but lose moderation tools.`}
      confirmLabel="Remove"
      onConfirm={() => run(() => setModerator(clubId, userId, false))}
    />
  );
}

/**
 * Head CR, Head GR and HOD share the same admin access; this sets which title a user holds.
 * Granting or revoking access asks first; switching between admin titles doesn't, since access is unchanged.
 */
export function RoleMenu({ userId, name, role, title, isSelf }: { userId: string; name: string; role: "student" | "admin"; title: string | null; isSelf: boolean }) {
  const { pending, run } = useRun();
  const [confirm, setConfirm] = useState<{ kind: "grant"; title: string } | { kind: "revoke" } | null>(null);
  const first = name.split(" ")[0];

  return (
    <>
      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        destructive={confirm?.kind === "revoke"}
        title={confirm?.kind === "grant" ? `Make ${name} ${confirm.title}?` : `Revoke ${name}'s admin access?`}
        description={
          confirm?.kind === "grant"
            ? `${first} will get full admin access: approving clubs, assigning moderators, publishing announcements and events, and changing roles.`
            : `${first} goes back to a student account and loses access to the admin console.`
        }
        confirmLabel={confirm?.kind === "grant" ? "Make admin" : "Revoke access"}
        onConfirm={() => confirm && run(() => (confirm.kind === "grant" ? setUserRole(userId, "admin", confirm.title) : setUserRole(userId, "student", null)))}
      />
      <Dropdown>
        <DropdownTrigger asChild>
          <Button size="sm" variant={role === "admin" ? "soft" : "secondary"} disabled={pending || isSelf} title={isSelf ? "You can't change your own role" : undefined}>
            {pending ? <Spinner /> : role === "admin" ? <Crown /> : null}
            {role === "admin" ? title : "Student"}
          </Button>
        </DropdownTrigger>
        <DropdownContent>
          <DropdownLabel>Make admin as</DropdownLabel>
          {ADMIN_TITLES.map((t) => (
            <DropdownItem key={t} disabled={role === "admin" && title === t} onSelect={() => (role === "admin" ? run(() => setUserRole(userId, "admin", t)) : setConfirm({ kind: "grant", title: t }))}>
              <Crown /> {t}
            </DropdownItem>
          ))}
          {role === "admin" && (
            <>
              <DropdownSeparator />
              <DropdownItem danger onSelect={() => setConfirm({ kind: "revoke" })}>
                <UserMinus /> Revoke admin access
              </DropdownItem>
            </>
          )}
        </DropdownContent>
      </Dropdown>
    </>
  );
}
