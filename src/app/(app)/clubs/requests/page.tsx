import { ClipboardList, Plus } from "@/components/ui/icons";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ClubIcon } from "@/components/ui/club-icon";
import { RequestStatus, WithdrawButton } from "./request-bits";
import { formatDateTime, timeAgo } from "@/lib/utils";
import type { ClubRequest } from "@/lib/types";

export const metadata = { title: "My club requests" };

export default async function MyRequestsPage() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { data } = await supabase.from("club_requests").select("*").eq("requested_by", viewer.id).order("created_at", { ascending: false });
  const requests = (data ?? []) as ClubRequest[];

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="My club requests"
        description="Track the clubs you've proposed. Admins review each request and you'll be notified of the decision."
        actions={<LinkButton href="/clubs/new" variant="accent"><Plus /> New request</LinkButton>}
      />
      {requests.length ? (
        <div className="space-y-2.5">
          {requests.map((r) => (
            <div key={r.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-start animate-fade-up">
              <ClubIcon icon={r.icon} color={r.color} size={52} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-xl font-bold">{r.name}</h3>
                  <RequestStatus status={r.status} />
                </div>
                <p className="mt-1 text-sm text-ink-2">{r.description}</p>
                <ol className="mt-4 flex items-center gap-1.5 text-[11px] font-bold" aria-label="Request progress">
                  {[
                    { label: "Submitted", done: true },
                    { label: "In review", done: r.status !== "pending", active: r.status === "pending" },
                    { label: r.status === "rejected" ? "Rejected" : "Approved", done: r.status === "approved", bad: r.status === "rejected" },
                  ].map((st, i) => (
                    <li key={st.label} className="flex items-center gap-1.5">
                      {i > 0 && <span className={st.done || st.bad || st.active ? "h-0.5 w-5 rounded-full bg-ink/30" : "h-0.5 w-5 rounded-full bg-line-strong"} />}
                      <span
                        className={
                          st.bad ? "rounded-full bg-danger-soft px-2.5 py-1 text-danger"
                          : st.done ? (i === 2 ? "rounded-full bg-pop px-2.5 py-1 text-pop-ink" : "rounded-full bg-ink px-2.5 py-1 text-bg")
                          : st.active ? "rounded-full bg-warning-soft px-2.5 py-1 text-warning"
                          : "rounded-full bg-surface-3 px-2.5 py-1 text-faint"
                        }
                      >
                        {st.label}
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 text-xs text-muted" title={formatDateTime(r.created_at)}>
                  Submitted {timeAgo(r.created_at)}
                  {r.reviewed_at && ` · reviewed ${timeAgo(r.reviewed_at)}`}
                </p>
              </div>
              {r.status === "pending" && <WithdrawButton id={r.id} />}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={ClipboardList} title="No requests yet" description="Have an idea for a club that doesn't exist? Propose it and the admins will review it." action={<LinkButton href="/clubs/new" variant="accent">Request a club</LinkButton>} />
      )}
    </div>
  );
}
