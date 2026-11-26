"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MessageCircle, Search, ShieldCheck, Users } from "@/components/ui/icons";
import { ClubIcon } from "@/components/ui/club-icon";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { JoinButton } from "@/components/clubs/join-button";
import { cn, pluralize, timeAgo } from "@/lib/utils";
import type { Club } from "@/lib/types";

type Row = Club & { joined: boolean; moderating: boolean };
type Filter = "all" | "joined" | "discover";

export function ClubGrid({ clubs }: { clubs: Row[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return clubs.filter(
      (c) =>
        (filter === "all" || (filter === "joined" ? c.joined : !c.joined)) &&
        (!term || c.name.toLowerCase().includes(term) || c.description.toLowerCase().includes(term)),
    );
  }, [clubs, q, filter]);

  const counts = { all: clubs.length, joined: clubs.filter((c) => c.joined).length, discover: clubs.filter((c) => !c.joined).length };

  return (
    <>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter clubs…" aria-label="Filter clubs" className="field !rounded-full pl-10" />
        </div>
        <div className="inline-flex gap-1 self-start rounded-full bg-surface-3 p-1 ring-1 ring-line ring-inset" role="tablist">
          {(["all", "joined", "discover"] as Filter[]).map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cn("h-8 rounded-full px-3.5 text-[13px] font-bold capitalize transition-all", filter === f ? "bg-surface text-ink ring-1 ring-line dark:bg-white/12" : "text-muted hover:text-ink")}
            >
              {f} <span className={filter === f ? "text-accent-ink" : "text-faint"}>{counts[f]}</span>
            </button>
          ))}
        </div>
      </div>

      {visible.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((c) => (
            <article key={c.id} className="card card-hover group relative flex flex-col overflow-hidden p-5 animate-fade-up">
              <Link href={`/c/${c.slug}`} className="absolute inset-0 z-0" aria-label={c.name} />
              <div
                aria-hidden
                className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full opacity-90 blur-2xl transition-transform duration-500 group-hover:scale-125"
                style={{ background: `radial-gradient(circle, var(--c-${c.color}) 0%, transparent 70%)` }}
              />
              <div className="relative flex items-start justify-between">
                <ClubIcon icon={c.icon} color={c.color} size={56} />
                <JoinButton clubId={c.id} clubName={c.name} joined={c.joined} isModerator={c.moderating} />
              </div>
              <h3 className="relative mt-5 flex items-center gap-2 font-display text-xl font-bold group-hover:text-accent-ink">
                {c.name}
                {c.moderating && <Badge tone="success"><ShieldCheck /> MOD</Badge>}
              </h3>
              <p className="relative mt-1 line-clamp-2 flex-1 text-sm text-muted">{c.description}</p>
              <div className="relative mt-5 flex items-center gap-2 text-xs font-semibold text-muted">
                <span className="flex items-center gap-1.5 rounded-full bg-surface-3 px-2.5 py-1"><Users className="size-3.5" />{pluralize(c.member_count, "member")}</span>
                <span className="flex items-center gap-1.5 rounded-full bg-surface-3 px-2.5 py-1"><MessageCircle className="size-3.5" />{pluralize(c.post_count, "post")}</span>
                {c.last_post_at && <span className="ml-auto truncate text-faint">active {timeAgo(c.last_post_at)}</span>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState icon={Search} title="No clubs match" description={filter === "joined" ? "You haven't joined any clubs yet." : "Try a different search, or request a new club."} />
      )}
    </>
  );
}
