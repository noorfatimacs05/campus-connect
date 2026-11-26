import Link from "next/link";
import { ArrowLeft, Compass } from "@/components/ui/icons";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Composer } from "@/components/posts/composer";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/button";

export const metadata = { title: "Create post" };

export default async function SubmitPage({ searchParams }: PageProps<"/submit">) {
  const { club } = await searchParams;
  const viewer = await requireViewer();
  const supabase = await createClient();

  // Students post in clubs they've joined; admins can post anywhere.
  let query = supabase.from("clubs").select("id, name, slug, icon, color").order("name");
  if (!viewer.isAdmin) query = query.in("id", [...viewer.memberships.keys()]);
  const { data: clubs } = viewer.isAdmin || viewer.memberships.size ? await query : { data: [] };
  const defaultClub = clubs?.find((c) => c.slug === club);

  return (
    <div className="mx-auto max-w-2xl">
      <Link href={defaultClub ? `/c/${defaultClub.slug}` : "/home"} className="glass-btn mb-4 inline-flex h-9 items-center gap-1.5 rounded-full pr-4 pl-3 text-sm font-semibold text-ink-2 transition-colors hover:text-ink">
        <ArrowLeft className="size-4" /> Back
      </Link>
      <h1 className="font-display text-[30px] leading-tight font-bold">Create a post</h1>
      <p className="mt-1 mb-5 text-[15px] text-muted">Share a question, a resource or an update with your club.</p>
      {clubs?.length ? (
        <Composer clubs={clubs} defaultClubId={defaultClub?.id} userId={viewer.id} />
      ) : (
        <EmptyState icon={Compass} title="Join a club first" description="Posts live inside clubs. Join one that fits your topic, then come back to post." action={<LinkButton href="/clubs" variant="accent">Explore clubs</LinkButton>} />
      )}
    </div>
  );
}
