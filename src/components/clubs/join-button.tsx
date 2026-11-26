"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { Check, Plus } from "@/components/ui/icons";
import { joinClub, leaveClub } from "@/app/actions/clubs";
import { buttonClass, type ButtonSize } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";

/** Join instantly; leaving asks for confirmation. "Joined" turns into "Leave" on hover. */
export function JoinButton({ clubId, clubName, joined, isModerator, size = "sm", className }: {
  clubId: string;
  clubName: string;
  joined: boolean;
  isModerator?: boolean;
  size?: ButtonSize;
  className?: string;
}) {
  const router = useRouter();
  const [isJoined, setJoined] = useState(joined);
  const [optimistic, setOptimistic] = useOptimistic(isJoined);
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);

  function join() {
    start(async () => {
      setOptimistic(true);
      const r = await joinClub(clubId);
      if (r.ok) {
        setJoined(true);
        toast.success(r.message, { description: `You'll now see ${clubName} posts on your home feed.` });
        router.refresh();
      } else toast.error(r.error);
    });
  }

  if (!optimistic) {
    return (
      <button type="button" onClick={join} disabled={pending} className={buttonClass("primary", size, cn("relative z-10", className))}>
        <Plus /> Join
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirm(true)}
        className={buttonClass("secondary", size, cn("group/join relative z-10 hover:bg-danger-soft hover:text-danger", className))}
      >
        <Check className="group-hover/join:hidden" />
        <span className="group-hover/join:hidden">Joined</span>
        <span className="hidden group-hover/join:inline">Leave</span>
      </button>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`Leave ${clubName}?`}
        description={
          isModerator
            ? "You're a moderator here. Leaving also removes your moderator role — an admin would need to assign it again."
            : "Its posts will stop appearing in your feed. You can rejoin anytime."
        }
        confirmLabel="Leave club"
        onConfirm={async () => {
          const r = await leaveClub(clubId);
          if (r.ok) {
            setJoined(false);
            toast(r.message);
            router.refresh();
          } else toast.error(r.error);
        }}
      />
    </>
  );
}
