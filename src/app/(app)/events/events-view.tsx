"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Ban, CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, Clock, MapPin, Pencil, RotateCcw, Trash2 } from "@/components/ui/icons";
import { deleteEvent, setEventStatus } from "@/app/actions/department";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { CATEGORY_TONE } from "@/components/events/event-tile";
import { EventDialog } from "./event-form";
import { EVENT_CATEGORIES } from "@/lib/constants";
import { cn, formatDate, formatDay, formatMonthShort, formatTime, localDateKey } from "@/lib/utils";
import type { EventRow } from "@/lib/types";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function monthGrid(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7; // Monday-first
  const days: { key: string; day: number; inMonth: boolean }[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(Date.UTC(year, month, 1 - offset + i));
    days.push({ key: d.toISOString().slice(0, 10), day: d.getUTCDate(), inMonth: d.getUTCMonth() === month });
  }
  return days;
}

export function EventsView({ events, isAdmin, nowIso }: { events: EventRow[]; isAdmin: boolean; nowIso: string }) {
  const params = useSearchParams();
  const todayKey = localDateKey(nowIso);
  const focusId = params.get("e");
  const focused = events.find((e) => e.id === focusId);
  const initial = focused ? localDateKey(focused.starts_at) : todayKey;
  const [cursor, setCursor] = useState({ y: Number(initial.slice(0, 4)), m: Number(initial.slice(5, 7)) - 1 });
  const [selected, setSelected] = useState<string | null>(focused ? localDateKey(focused.starts_at) : null);
  const [tab, setTab] = useState<"upcoming" | "past">(focused && focused.starts_at < nowIso ? "past" : "upcoming");

  const byDay = useMemo(() => {
    const map = new Map<string, EventRow[]>();
    events.forEach((e) => {
      const k = localDateKey(e.starts_at);
      map.set(k, [...(map.get(k) ?? []), e]);
    });
    return map;
  }, [events]);

  const upcoming = events.filter((e) => (e.ends_at ?? e.starts_at) >= nowIso);
  const past = events.filter((e) => (e.ends_at ?? e.starts_at) < nowIso).reverse();
  const list = selected ? byDay.get(selected) ?? [] : tab === "upcoming" ? upcoming : past;
  const monthLabel = new Date(Date.UTC(cursor.y, cursor.m, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

  function shift(delta: number) {
    setCursor(({ y, m }) => {
      const d = new Date(Date.UTC(y, m + delta, 1));
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
    });
  }

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[360px_minmax(0,1fr)]">
      {/* Calendar */}
      <aside className="lg:sticky lg:top-22 lg:self-start">
        <div className="card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">{monthLabel}</h2>
            <div className="flex gap-1">
              <button onClick={() => shift(-1)} className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-3 hover:text-ink" aria-label="Previous month"><ChevronLeft className="size-4" /></button>
              <button
                onClick={() => {
                  setCursor({ y: Number(todayKey.slice(0, 4)), m: Number(todayKey.slice(5, 7)) - 1 });
                  setSelected(null);
                }}
                className="h-8 rounded-full px-2.5 text-xs font-semibold text-muted hover:bg-surface-3 hover:text-ink"
              >
                Today
              </button>
              <button onClick={() => shift(1)} className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-3 hover:text-ink" aria-label="Next month"><ChevronRight className="size-4" /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-faint">
            {WEEKDAYS.map((d) => <div key={d} className="py-1.5">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {monthGrid(cursor.y, cursor.m).map(({ key, day, inMonth }) => {
              const dayEvents = byDay.get(key) ?? [];
              const isSel = selected === key;
              return (
                <button
                  key={key}
                  onClick={() => setSelected(isSel ? null : key)}
                  aria-pressed={isSel}
                  aria-label={`${key}${dayEvents.length ? `, ${dayEvents.length} event${dayEvents.length > 1 ? "s" : ""}` : ""}`}
                  className={cn(
                    "relative flex aspect-square flex-col items-center justify-center rounded-full text-sm transition-colors",
                    !inMonth && "text-faint",
                    inMonth && "hover:bg-surface-3",
                    key === todayKey && !isSel && "font-bold text-accent-ink ring-1 ring-accent/40",
                    isSel && "bg-ink font-bold text-bg hover:bg-ink",
                  )}
                >
                  {day}
                  {dayEvents.length > 0 && (
                    <span className="absolute bottom-1.5 flex gap-0.5">
                      {dayEvents.slice(0, 3).map((e) => (
                        <span
                          key={e.id}
                          className={cn("size-1.5 rounded-full", e.status === "cancelled" && "opacity-30")}
                          style={{ background: isSel ? "currentColor" : `var(--c-${CATEGORY_TONE[e.category]}-fg)` }}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 border-t border-line pt-3">
            {EVENT_CATEGORIES.map((c) => (
              <span key={c.value} className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                <span className="size-2 rounded-full" style={{ background: `var(--c-${CATEGORY_TONE[c.value]}-fg)` }} /> {c.label}
              </span>
            ))}
          </div>
        </div>
      </aside>

      {/* List */}
      <section className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          {selected ? (
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-bold">{formatDate(`${selected}T12:00:00+05:00`)}</h2>
              <button onClick={() => setSelected(null)} className="rounded-full bg-surface-3 px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink">Clear</button>
            </div>
          ) : (
            <div className="inline-flex gap-1 rounded-full bg-surface-3 p-1 ring-1 ring-line ring-inset">
              {(["upcoming", "past"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  aria-pressed={tab === t}
                  className={cn("h-8 rounded-full px-3.5 text-[13px] font-bold capitalize transition-all", tab === t ? "bg-surface text-ink ring-1 ring-line dark:bg-white/12" : "text-muted hover:text-ink")}
                >
                  {t} <span className="opacity-60">{t === "upcoming" ? upcoming.length : past.length}</span>
                </button>
              ))}
            </div>
          )}
          {isAdmin && selected && (
            <EventDialog defaultDate={selected} trigger={<Button variant="secondary" size="sm"><CalendarPlus /> Add on this day</Button>} />
          )}
        </div>

        {list.length ? (
          <div className="space-y-2.5">
            {list.map((e) => <EventCard key={e.id} event={e} isAdmin={isAdmin} highlighted={e.id === focusId} past={(e.ends_at ?? e.starts_at) < nowIso} />)}
          </div>
        ) : (
          <EmptyState
            icon={CalendarDays}
            title={selected ? "No events this day" : tab === "upcoming" ? "No upcoming events" : "No past events"}
            description={isAdmin ? "Create an event and every student will be notified." : "Check back soon — new events are announced here."}
          />
        )}
      </section>
    </div>
  );
}

function EventCard({ event, isAdmin, highlighted, past }: { event: EventRow; isAdmin: boolean; highlighted: boolean; past: boolean }) {
  const router = useRouter();
  const cancelled = event.status === "cancelled";
  const tone = CATEGORY_TONE[event.category] ?? "lavender";

  async function run(p: Promise<{ ok: boolean; message?: string; error?: string }>) {
    const r = await p;
    if (r.ok) {
      toast.success(r.message);
      router.refresh();
    } else toast.error(r.error);
  }

  return (
    <article
      id={`e-${event.id}`}
      className={cn("card ticket flex animate-fade-up overflow-hidden !p-0", highlighted && "outline-2 outline-offset-2 outline-accent", past && !cancelled && "opacity-80")}
    >
      <div
        className={cn("flex w-[108px] shrink-0 flex-col items-center justify-center py-5 text-center", cancelled && "grayscale")}
        style={{ background: `var(--c-${tone})`, color: `var(--c-${tone}-fg)` }}
      >
        <span className="text-[11px] font-extrabold tracking-wider uppercase opacity-80">{formatMonthShort(event.starts_at)}</span>
        <span className="font-display text-[44px] leading-none font-extrabold">{formatDay(event.starts_at)}</span>
        <span className="mt-1 text-[11px] font-bold opacity-80">{formatTime(event.starts_at)}</span>
      </div>
      <div className="min-w-0 flex-1 border-l-2 border-dashed border-line-strong p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold" style={{ background: `var(--c-${tone})`, color: `var(--c-${tone}-fg)` }}>
            {EVENT_CATEGORIES.find((c) => c.value === event.category)?.label}
          </span>
          {cancelled && <Badge tone="danger"><Ban /> Cancelled</Badge>}
          {past && !cancelled && <Badge tone="outline">Past</Badge>}
        </div>
        <h3 className={cn("mt-2 font-display text-xl leading-snug font-bold", cancelled && "text-muted line-through")}>{event.title}</h3>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
          <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />{formatDate(event.starts_at)}</span>
          <span className="flex items-center gap-1.5"><Clock className="size-3.5" />{formatTime(event.starts_at)}{event.ends_at && ` – ${formatTime(event.ends_at)}`}</span>
          <span className="flex items-center gap-1.5"><MapPin className="size-3.5" />{event.venue}</span>
        </div>
        <p className="prose-body mt-3 text-sm text-ink-2">{event.description}</p>

        {isAdmin && (
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-3">
            <EventDialog existing={event} trigger={<Button size="sm" variant="secondary"><Pencil /> Edit</Button>} />
            {cancelled ? (
              <Button size="sm" variant="secondary" onClick={() => run(setEventStatus(event.id, "scheduled"))}><RotateCcw /> Restore</Button>
            ) : (
              <ConfirmDialog
                trigger={<Button size="sm" variant="danger-soft"><Ban /> Cancel event</Button>}
                title={`Cancel "${event.title}"?`}
                description="It stays on the calendar marked as cancelled, and every student is notified. You can restore it later."
                confirmLabel="Cancel event"
                onConfirm={() => run(setEventStatus(event.id, "cancelled"))}
              />
            )}
            <ConfirmDialog
              trigger={<Button size="sm" variant="ghost" className="ml-auto text-muted hover:text-danger"><Trash2 /> Delete</Button>}
              title="Delete permanently?"
              description="This removes the event from the calendar entirely. Use Cancel instead if students should still see it."
              confirmLabel="Delete"
              onConfirm={() => run(deleteEvent(event.id))}
            />
          </div>
        )}
      </div>
    </article>
  );
}
