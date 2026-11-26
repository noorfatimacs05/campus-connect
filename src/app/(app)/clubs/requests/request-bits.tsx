"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCheck, Clock, X } from "@/components/ui/icons";
import { withdrawRequest } from "@/app/actions/clubs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function RequestStatus({ status }: { status: "pending" | "approved" | "rejected" }) {
  if (status === "approved") return <Badge tone="success"><CheckCheck /> Approved</Badge>;
  if (status === "rejected") return <Badge tone="danger"><X /> Declined</Badge>;
  return <Badge tone="warning"><Clock /> Pending review</Badge>;
}

export function WithdrawButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <ConfirmDialog
      trigger={<Button variant="ghost" size="sm">Withdraw</Button>}
      title="Withdraw this request?"
      description="Admins will no longer see it. You can submit a new request later."
      confirmLabel="Withdraw"
      onConfirm={async () => {
        const r = await withdrawRequest(id);
        if (r.ok) {
          toast(r.message);
          router.refresh();
        } else toast.error(r.error);
      }}
    />
  );
}
