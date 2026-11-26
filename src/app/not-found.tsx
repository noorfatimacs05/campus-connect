import { Compass } from "@/components/ui/icons";
import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-5">
      <div className="text-center">
        <p className="font-display text-[96px] leading-none font-bold tracking-tighter text-line-strong">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold">This page wandered off</h1>
        <p className="mt-2 text-muted">The post, club or page you&apos;re looking for doesn&apos;t exist or was removed.</p>
        <LinkButton href="/home" variant="accent" className="mt-6"><Compass /> Back to Campus Connect</LinkButton>
      </div>
    </div>
  );
}
