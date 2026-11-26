import { CalendarClock, Megaphone, Plus } from "@/components/ui/icons";
import { requireViewer } from "@/lib/auth";
import { signAttachments } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Segmented } from "@/components/ui/segmented";
import { EmptyState } from "@/components/ui/empty-state";
import { Orbs } from "@/components/ui/orbs";
import { Attachment, LinkPreview } from "@/components/posts/attachment";
import { AnnouncementDialog } from "./announcement-form";
import { AnnouncementAdminMenu } from "./announcement-admin-menu";
import { ANNOUNCEMENT_CATEGORIES } from "@/lib/constants";
import { formatDate, formatTime, timeAgo } from "@/lib/utils";
import type { Announcement } from "@/lib/types";

export const metadata = { title: "Announcements" };

const TONE: Record<string, BadgeTone> = { general: "neutral", academic: "accent", exam: "warning", event: "success", urgent: "danger" };

export default async function AnnouncementsPage({ searchParams }: PageProps<"/announcements">) {
  const { cat } = await searchParams;
  const category = typeof cat === "string" && ANNOUNCEMENT_CATEGORIES.some((c) => c.value === cat) ? cat : "all";
  const viewer = await requireViewer();
  const supabase = await createClient();

  let query = supabase.from("announcements").select("*, author:profiles(full_name, admin_title)").order("published_at", { ascending: false });
  if (category !== "all") query = query.eq("category", category);
  const { data } = await query;
  const items = (data ?? []) as Announcement[];
  const urls = await signAttachments(items.map((a) => a.attachment_path));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Announcements"
        description="Official updates from the HOD, Head CR and Head GR."
        actions={
          viewer.isAdmin && (
            <AnnouncementDialog userId={viewer.id} trigger={<Button variant="accent"><Plus /> New announcement</Button>} />
          )
        }
      />

      <Segmented
        className="mb-3"
        active={category}
        items={[{ value: "all", label: "All", href: "/announcements" }, ...ANNOUNCEMENT_CATEGORIES.map((c) => ({ value: c.value, label: c.label, href: `/announcements?cat=${c.value}` }))]}
      />

      {items.length ? (
        <div className="relative space-y-3 before:absolute before:top-2 before:bottom-2 before:left-[19px] before:hidden before:w-0 before:border-l-2 before:border-dashed before:border-line-strong sm:before:block">
          {items.map((a, i) => (
            <article key={a.id} id={`a-${a.id}`} className="relative scroll-mt-24 sm:pl-14 animate-fade-up">
              <span className={i === 0 ? "tile-pop absolute top-5 left-0 hidden size-10 place-items-center !rounded-full sm:grid" : "glass-strong absolute top-5 left-0 hidden size-10 place-items-center rounded-full text-ink-2 sm:grid"}>
                <Megaphone className="size-[18px]" />
              </span>
              <div className="relative isolate">
              {i === 0 && <Orbs preset="corner" tone="lime" />}
              <div className="card p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {i === 0 && <Badge tone="pop">Latest</Badge>}
                      <Badge tone={TONE[a.category] ?? "neutral"}>{ANNOUNCEMENT_CATEGORIES.find((c) => c.value === a.category)?.label ?? a.category}</Badge>
                      <span className="text-xs font-medium text-muted">{a.author?.admin_title ?? "Admin"} · {a.author?.full_name ?? "Department"}</span>
                    </div>
                    <h2 className={i === 0 ? "mt-3 font-display text-[28px] leading-tight font-extrabold" : "mt-2.5 font-display text-xl leading-snug font-bold"}>{a.title}</h2>
                  </div>
                  {viewer.isAdmin && <AnnouncementAdminMenu announcement={a} userId={viewer.id} />}
                </div>
                <p className="prose-body mt-2 text-[15px] text-ink-2">{a.body}</p>
                {a.link_url && <LinkPreview url={a.link_url} />}
                {a.attachment_path && urls.get(a.attachment_path) && <Attachment url={urls.get(a.attachment_path)!} name={a.attachment_name} />}
                <p className="mt-4 flex items-center gap-1.5 border-t border-line pt-3 text-xs text-muted">
                  <CalendarClock className="size-3.5" />
                  Published <time dateTime={a.published_at} className="font-semibold text-ink-2">{formatDate(a.published_at)} at {formatTime(a.published_at)}</time>
                  <span className="text-faint">· {timeAgo(a.published_at)}</span>
                </p>
              </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Megaphone}
          title={category === "all" ? "No announcements yet" : "Nothing in this category"}
          description={viewer.isAdmin ? "Publish the first official update for the department." : "Official updates from the department will appear here."}
        />
      )}
    </div>
  );
}
