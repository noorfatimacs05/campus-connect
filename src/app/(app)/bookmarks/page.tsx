import { Bookmark } from "@/components/ui/icons";
import { requireViewer } from "@/lib/auth";
import { getFeed } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { PostCard } from "@/components/posts/post-card";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata = { title: "Saved posts" };

export default async function BookmarksPage() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { data } = await supabase.from("bookmarks").select("post_id, created_at").eq("user_id", viewer.id).order("created_at", { ascending: false });
  const order = (data ?? []).map((b) => b.post_id);
  const posts = await getFeed(viewer, { ids: order, sort: "new", limit: 200 });
  posts.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Saved posts" description="Posts you bookmarked, most recently saved first. Only you can see this list." />
      {posts.length ? (
        <div className="space-y-2.5">{posts.map((p) => <PostCard key={p.id} post={p} viewerId={viewer.id} />)}</div>
      ) : (
        <EmptyState icon={Bookmark} title="Nothing saved yet" description="Tap Save on any post to keep it here for later — great for notes, resources and links." />
      )}
    </div>
  );
}
