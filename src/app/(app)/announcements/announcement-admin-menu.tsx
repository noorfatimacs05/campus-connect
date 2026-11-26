"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Trash2 } from "@/components/ui/icons";
import { deleteAnnouncement } from "@/app/actions/department";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { AnnouncementDialog } from "./announcement-form";
import type { Announcement } from "@/lib/types";

export function AnnouncementAdminMenu({ announcement, userId }: { announcement: Announcement; userId: string }) {
  const router = useRouter();
  return (
    <div className="flex gap-1">
      <AnnouncementDialog
        userId={userId}
        existing={announcement}
        trigger={<button className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-3 hover:text-ink" aria-label="Edit announcement"><Pencil className="size-4" /></button>}
      />
      <ConfirmDialog
        trigger={<button className="grid size-8 place-items-center rounded-full text-muted hover:bg-danger-soft hover:text-danger" aria-label="Delete announcement"><Trash2 className="size-4" /></button>}
        title="Delete this announcement?"
        description="Students will no longer see it. This can't be undone."
        confirmLabel="Delete"
        onConfirm={async () => {
          const r = await deleteAnnouncement(announcement.id);
          if (r.ok) {
            toast(r.message);
            router.refresh();
          } else toast.error(r.error);
        }}
      />
    </div>
  );
}
