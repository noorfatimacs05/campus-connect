import { ClipboardList, Plus } from "@/components/ui/icons";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { LinkButton } from "@/components/ui/button";
import { ClubGrid } from "./club-grid";
import type { Club } from "@/lib/types";

export const metadata = { title: "Explore clubs" };

export default async function ClubsPage() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { data } = await supabase.from("club_directory").select("*").order("member_count", { ascending: false });
  const clubs = ((data ?? []) as Club[]).map((c) => ({
    ...c,
    joined: viewer.memberships.has(c.id),
    moderating: viewer.memberships.get(c.id) === true,
  }));

  return (
    <>
      <PageHeader
        title="Explore clubs"
        description="Find your people. Join clubs to follow their discussions, or propose a new one for the admins to approve."
        actions={
          <>
            <LinkButton href="/clubs/requests" variant="secondary"><ClipboardList /> My requests</LinkButton>
            <LinkButton href="/clubs/new" variant="accent"><Plus /> Request a club</LinkButton>
          </>
        }
      />
      <ClubGrid clubs={clubs} />
    </>
  );
}
