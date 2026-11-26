import Link from "next/link";
import { Search } from "@/components/ui/icons";
import { requireViewer } from "@/lib/auth";
import { getFeed } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { PostCard } from "@/components/posts/post-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ClubIcon } from "@/components/ui/club-icon";
import { EventListItem } from "@/components/events/event-tile";
import { pluralize } from "@/lib/utils";
import type { Club, EventRow } from "@/lib/types";

export const metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const { q } = await searchParams;
  const term = (typeof q === "string" ? q : "").trim().slice(0, 80);
  const viewer = await requireViewer();

  if (!term) {
    return <EmptyState icon={Search} title="Search Campus Connect" description="Find posts, clubs and events. Tip: press Ctrl + K anywhere." />;
  }

  const supabase = await createClient();
  const safe = term.replace(/[%_,()]/g, " ");
  const [posts, { data: clubs }, { data: events }] = await Promise.all([
    getFeed(viewer, { search: term, sort: "top", limit: 30 }),
    supabase.from("club_directory").select("*").or(`name.ilike.%${safe}%,description.ilike.%${safe}%`).limit(6),
    supabase.from("events").select("*").or(`title.ilike.%${safe}%,venue.ilike.%${safe}%`).order("starts_at", { ascending: false }).limit(5),
  ]);
  const total = posts.length + (clubs?.length ?? 0) + (events?.length ?? 0);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={`Results for “${term}”`} description={`${pluralize(total, "result")} across posts, clubs and events.`} />
      {total === 0 && <EmptyState icon={Search} title="No matches" description="Try a shorter or different keyword." />}

      {!!clubs?.length && (
        <section className="mb-8">
          <h2 className="label-eyebrow mb-3 px-1">Clubs</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(clubs as Club[]).map((c) => (
              <Link key={c.id} href={`/c/${c.slug}`} className="card card-hover flex items-center gap-3 !rounded-full p-2 pr-4">
                <ClubIcon icon={c.icon} color={c.color} size={40} />
                <span className="min-w-0">
                  <span className="block truncate font-bold">{c.name}</span>
                  <span className="text-xs text-muted">{pluralize(c.member_count, "member")}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {!!events?.length && (
        <section className="mb-8">
          <h2 className="label-eyebrow mb-3 px-1">Events</h2>
          <div className="card p-2">{(events as EventRow[]).map((e) => <EventListItem key={e.id} event={e} />)}</div>
        </section>
      )}

      {!!posts.length && (
        <section>
          <h2 className="label-eyebrow mb-3 px-1">Posts</h2>
          <div className="space-y-2.5">{posts.map((p) => <PostCard key={p.id} post={p} viewerId={viewer.id} />)}</div>
        </section>
      )}
    </div>
  );
}
