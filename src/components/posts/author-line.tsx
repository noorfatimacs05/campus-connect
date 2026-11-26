import Link from "next/link";
import { Crown, ShieldCheck } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";

/** Author name with role badges: admins show their title (HOD / Head CR / Head GR), moderators get a MOD tag. */
export function AuthorBadges({ title, isMod }: { title: string | null; isMod?: boolean }) {
  return (
    <>
      {title && <Badge tone="accent"><Crown /> {title}</Badge>}
      {!title && isMod && <Badge tone="success"><ShieldCheck /> MOD</Badge>}
    </>
  );
}

export function AuthorLink({ id, name }: { id: string; name: string }) {
  return (
    <Link href={`/u/${id}`} className="font-semibold text-ink hover:underline">
      {name}
    </Link>
  );
}
