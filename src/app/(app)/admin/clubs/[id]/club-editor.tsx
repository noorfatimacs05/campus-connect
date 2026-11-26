"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Trash2 } from "@/components/ui/icons";
import { deleteClub, updateClub } from "@/app/actions/clubs";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { AppearancePicker } from "@/components/clubs/appearance-picker";
import type { Club } from "@/lib/types";

export function ClubEditor({ club }: { club: Club }) {
  const router = useRouter();
  const [name, setName] = useState(club.name);
  const [description, setDescription] = useState(club.description);
  const [icon, setIcon] = useState(club.icon);
  const [color, setColor] = useState(club.color);
  const [pending, start] = useTransition();

  return (
    <div className="space-y-5">
      <Field label="Name" htmlFor="c-name">
        <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} className="field" />
      </Field>
      <Field label="Description" htmlFor="c-desc">
        <textarea id="c-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="field resize-none" />
      </Field>
      <AppearancePicker icon={icon} color={color} onIcon={setIcon} onColor={setColor} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5">
        <ConfirmDialog
          trigger={<Button variant="danger-soft"><Trash2 /> Delete club</Button>}
          title={`Delete ${club.name}?`}
          description={`This permanently removes the club, its ${club.post_count} posts and all comments, and its ${club.member_count} memberships.`}
          confirmLabel="Delete club"
          onConfirm={async () => {
            const r = await deleteClub(club.id);
            if (r.ok) {
              toast.success(r.message);
              router.push("/admin?tab=clubs");
            } else toast.error(r.error);
          }}
        />
        <Button
          variant="accent"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await updateClub(club.id, { name, description, icon, color });
              if (r.ok) {
                toast.success(r.message);
                router.refresh();
              } else toast.error(r.error);
            })
          }
        >
          {pending && <Spinner />} Save changes
        </Button>
      </div>
    </div>
  );
}
