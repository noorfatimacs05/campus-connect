import { ArrowBigUp, Bell, CalendarDays, MapPin, Megaphone, MessageCircle } from "@/components/ui/icons";
import { Logo } from "@/components/brand";
import { ClubIcon } from "@/components/ui/club-icon";

/** Split-screen auth: glass form on the left, a floating bento collage on a brand gradient on the right. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh gap-3 p-3 lg:h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-2 py-3 sm:px-8">
        <Logo />
        <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-4">
          <div className="card p-6 animate-fade-up sm:p-7">{children}</div>
        </main>
      </div>

      <aside className="tile-brand relative hidden overflow-hidden !rounded-[32px] p-10 lg:block">
        <div className="pointer-events-none absolute -top-32 -right-24 size-[520px] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.32)_0%,transparent_65%)] blur-2xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 size-[460px] rounded-full bg-[radial-gradient(circle,#ff8fc8_0%,transparent_65%)] opacity-60 blur-2xl" />

        <div className="relative flex h-full flex-col">
          <p className="text-sm font-semibold text-white/70">Your department, in one place</p>
          <h2 className="mt-3 max-w-md font-display text-[46px] leading-[1] font-extrabold">
            Clubs, conversations & campus life — connected.
          </h2>

          <div className="mt-auto grid grid-cols-6 gap-3">
            {/* Post card */}
            <div className="col-span-4 rounded-[24px] bg-white/90 p-5 text-[#12132a] backdrop-blur-xl">
              <div className="flex items-center gap-2.5">
                <ClubIcon icon="code" color="lavender" size={32} />
                <div className="text-xs">
                  <p className="font-bold">Coding Club</p>
                  <p className="text-[#6b6e86]">Ayesha K. · 2h ago</p>
                </div>
              </div>
              <p className="mt-3 font-display text-lg leading-snug font-bold">Who&apos;s up for a DSA grind session before midterms? 🧠</p>
              <div className="mt-4 flex gap-2 text-xs font-bold">
                <span className="flex items-center gap-1 rounded-full bg-[#5b4bff]/10 px-2.5 py-1 text-[#4433e0]"><ArrowBigUp className="size-3.5 fill-current" /> 48</span>
                <span className="flex items-center gap-1 rounded-full bg-[#12132a]/5 px-2.5 py-1 text-[#3a3c55]"><MessageCircle className="size-3.5" /> 16 replies</span>
              </div>
            </div>

            {/* Event tile */}
            <div className="tile-pop col-span-2 flex flex-col p-5">
              <span className="flex items-center gap-1.5 text-xs font-bold"><CalendarDays className="size-3.5" /> Fri</span>
              <p className="mt-auto font-display text-[44px] leading-none font-extrabold">04</p>
              <p className="mt-1 text-sm leading-tight font-bold">Speed Programming</p>
              <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold opacity-70"><MapPin className="size-3" /> Lab 1</p>
            </div>

            {/* Announcement */}
            <div className="col-span-3 flex items-center gap-3 rounded-[24px] bg-white/15 p-4 ring-1 ring-white/25 backdrop-blur-xl">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-[#5b4bff]"><Megaphone className="size-5" /></span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold">Midterm schedule out</p>
                <p className="text-xs text-white/70">HOD · Official</p>
              </div>
            </div>

            {/* Notification */}
            <div className="col-span-3 flex items-center gap-3 rounded-[24px] bg-white/15 p-4 ring-1 ring-white/25 backdrop-blur-xl">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-pop text-pop-ink"><Bell className="size-5" /></span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold">3 new replies</p>
                <p className="text-xs text-white/70">on your post in AI & ML</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
