import { Suspense } from "react";
import { CalendarPlus } from "@/components/ui/icons";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { EventDialog } from "./event-form";
import { EventsView } from "./events-view";
import type { EventRow } from "@/lib/types";

export const metadata = { title: "Events" };

export default async function EventsPage() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { data } = await supabase.from("events").select("*").order("starts_at");

  return (
    <>
      <PageHeader
        title="Department calendar"
        description="Upcoming and past CS Department events — contests, workshops, talks and socials."
        actions={viewer.isAdmin && <EventDialog trigger={<Button variant="accent"><CalendarPlus /> New event</Button>} />}
      />
      <Suspense>
        <EventsView events={(data ?? []) as EventRow[]} isAdmin={viewer.isAdmin} nowIso={new Date().toISOString()} />
      </Suspense>
    </>
  );
}
