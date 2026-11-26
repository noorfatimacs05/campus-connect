import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Instrument_Serif } from "next/font/google";
import {
  ArrowBigUp, ArrowRight, ArrowUpRight, Bell, CalendarDays, Clock3, MapPin, Megaphone, MessageCircle, Pin, ShieldCheck, Sparkles,
} from "@/components/ui/icons";
import { Logo } from "@/components/brand";
import { LinkButton } from "@/components/ui/button";
import { ClubIcon, ICONS } from "@/components/ui/club-icon";
import { Avatar } from "@/components/ui/avatar";
import {
  CountUp, Cursor, HeroDeck, LiveCounter, Magnetic, Reveal, ScrollEngine, Tilt, VelocityMarquee,
} from "@/components/landing/motion";
import { cn } from "@/lib/utils";
import "./landing.css";

const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-serif" });

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const CLUBS = [
  { icon: "code", name: "Coding Club", tag: "Weekly builds, code reviews and hack nights.", members: 128, bg: "#c9bfff" },
  { icon: "robot", name: "AI & ML Society", tag: "Paper reads, Kaggle squads and model demos.", members: 96, bg: "#a6efc9" },
  { icon: "game", name: "Game Dev Guild", tag: "Game jams, playtests and pixel art.", members: 74, bg: "#ffbdd8" },
  { icon: "shield", name: "Cyber Security Circle", tag: "CTFs, write-ups and ethical hacking.", members: 61, bg: "#b3d9ff" },
  { icon: "palette", name: "Design Studio", tag: "UI critiques and Figma sessions.", members: 58, bg: "#ffe383" },
  { icon: "book", name: "Study Corner", tag: "Notes, past papers and group study.", members: 143, bg: "#ffccad" },
  { icon: "trophy", name: "Competitive Programming", tag: "Contests, ratings and editorial nights.", members: 87, bg: "#d6ccff" },
  { icon: "rocket", name: "Startup Lab", tag: "Ideas, pitches and finding co-founders.", members: 49, bg: "#bfe2ff" },
  { icon: "camera", name: "Photography", tag: "Photo walks around campus.", members: 52, bg: "#ffc8de" },
  { icon: "cpu", name: "Robotics", tag: "Arduino, sensors and line followers.", members: 44, bg: "#b5f2d3" },
];

const NAV = [["Features", "#features"], ["Clubs", "#clubs"], ["Trust", "#trust"]] as const;

/* Manifesto copy. "*word" renders in the italic serif; {icon} renders an inline icon chip. */
const MANIFESTO =
  "Group chats bury everything. Notice boards get ignored. Campus Connect gives your department one *calm place {clubs} for the clubs you care about, discussions that *actually go somewhere, and official word from the HOD, Head CR and Head GR {megaphone} the moment it drops.";

function Roll({ children }: { children: string }) {
  return (
    <span className="lp-roll" data-text={children}>
      <span>{children}</span>
    </span>
  );
}

function Manifesto() {
  const tokens = MANIFESTO.split(" ");
  return (
    <p
      data-fx="progress"
      className="lp-words text-[clamp(30px,4.7vw,68px)] leading-[1.06] font-semibold tracking-[-0.042em] text-balance"
      style={{ "--n": tokens.length } as Vars}
    >
      {tokens.map((tok, i) => {
        const style = { "--i": i } as Vars;
        if (tok === "{clubs}") {
          return (
            <span key={i}>
              <span className="lp-w lp-chip bg-[image:var(--grad-brand)] text-white" style={style} aria-hidden>
                <ICONS.code weight="bold" /><ICONS.game weight="bold" /><ICONS.robot weight="bold" />
              </span>{" "}
            </span>
          );
        }
        if (tok === "{megaphone}") {
          return (
            <span key={i}>
              <span className="lp-w lp-chip bg-pop text-pop-ink" style={style} aria-hidden><Megaphone weight="bold" /></span>{" "}
            </span>
          );
        }
        const italic = tok.startsWith("*");
        return (
          <span key={i}>
            <span className={cn("lp-w", italic && "lp-serif")} style={style}>{italic ? tok.slice(1) : tok}</span>{" "}
          </span>
        );
      })}
    </p>
  );
}

function StackCard({ i, eyebrow, title, body, tags, className, tagClass, demo }: {
  i: number;
  eyebrow: string;
  title: ReactNode;
  body: string;
  tags: string[];
  className: string;
  tagClass: string;
  demo: ReactNode;
}) {
  return (
    <article data-fx="stack" className={cn("lp-stack-card", className)} style={{ "--i": i } as Vars}>
      <div className="grid h-full grid-cols-1 gap-8 p-6 sm:p-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] md:gap-12 md:p-12">
        <div className="flex flex-col">
          <div className="flex items-start justify-between">
            <span className="text-[clamp(64px,8vw,124px)] leading-[0.78] font-semibold tracking-[-0.06em]">0{i + 1}</span>
            <span className="mt-1 font-mono text-[11.5px] tracking-[0.16em] uppercase opacity-60">{eyebrow}</span>
          </div>
          <h3 className="mt-10 text-[clamp(32px,3.9vw,56px)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance md:mt-auto">{title}</h3>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed opacity-75 md:text-base">{body}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {tags.map((t) => <span key={t} className={cn("rounded-full px-3.5 py-1.5 text-xs font-bold", tagClass)}>{t}</span>)}
          </div>
        </div>
        <div className="relative flex min-h-[300px] items-center justify-center">{demo}</div>
      </div>
    </article>
  );
}

/* ---------- Hero deck cards ---------- */

function DeckEvent() {
  return (
    <div className="lp-face tile-pop p-5 text-left">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" /> Upcoming</span>
        <span className="lp-pulse rounded-full bg-pop-ink px-2 py-0.5 text-pop">Fri</span>
      </div>
      <p className="mt-8 text-[64px] leading-[0.8] font-semibold tracking-[-0.06em]">04</p>
      <p className="mt-3 text-xl leading-tight font-semibold tracking-tight">Speed Programming Contest</p>
      <p className="mt-2 flex items-center gap-1 text-xs font-semibold opacity-70"><MapPin className="size-3" /> Computer Lab 1 · 2:00 PM</p>
    </div>
  );
}

function DeckAnnouncement() {
  return (
    <div className="lp-face tile-brand p-5 text-left">
      <span className="grid size-11 place-items-center rounded-full bg-white/20"><Megaphone className="size-5" /></span>
      <p className="mt-10 text-[11px] font-extrabold tracking-wider uppercase opacity-70">Official · HOD</p>
      <p className="mt-1 text-[22px] leading-tight font-semibold tracking-tight">Midterm schedule published</p>
      <p className="mt-3 flex items-center gap-1.5 text-xs opacity-75"><Clock3 className="size-3.5" /> Mon, 1 Dec · 9:00 AM</p>
    </div>
  );
}

function DeckPost() {
  return (
    <div className="lp-face card glass-strong p-5 text-left">
      <div className="flex items-center gap-2.5 text-[13px]">
        <ClubIcon icon="code" color="lavender" size={34} />
        <div>
          <p className="font-bold">Coding Club</p>
          <p className="text-xs text-muted">Ayesha K. · 2h ago</p>
        </div>
        <span className="ml-auto hidden items-center gap-1 rounded-full bg-warning-soft px-2.5 py-0.5 text-[11px] font-bold text-warning sm:inline-flex"><Pin className="size-3" /> Pinned</span>
      </div>
      <p className="mt-4 text-[21px] leading-[1.12] font-semibold tracking-tight">Who&apos;s up for a DSA grind session before midterms? 🧠</p>
      <p className="mt-2 text-[13px] text-muted">Lab 3 · Thursday after 2 PM. Bring your LeetCode streaks.</p>
      <div className="mt-4 flex items-center gap-2 text-[13px] font-bold">
        <span className="flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1.5 text-accent-ink">
          <ArrowBigUp className="size-4 fill-current" /> <LiveCounter start={48} />
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-muted ring-1 ring-line ring-inset"><MessageCircle className="size-4" /> 16</span>
        <span className="ml-auto flex -space-x-2">
          {["a1", "b7", "c3"].map((id, i) => <Avatar key={id} id={id} name={["Sara Ali", "Omar N", "Zoya H"][i]} size={26} className="ring-2 ring-white dark:ring-[#161827]" />)}
        </span>
      </div>
    </div>
  );
}

function DeckClub() {
  return (
    <div className="lp-face rounded-[28px] bg-ink p-5 text-left text-bg">
      <div className="flex items-center justify-between">
        <span className="grid size-12 place-items-center rounded-2xl bg-[#a6efc9] text-[#12132a]"><ICONS.robot weight="duotone" className="size-6" /></span>
        <span className="lp-join lp-join-label rounded-full px-3 py-1.5 text-xs font-bold" />
      </div>
      <p className="mt-8 text-[22px] leading-tight font-semibold tracking-tight">AI &amp; ML Society</p>
      <p className="mt-1 text-[13px] opacity-60">96 members · 12 posts this week</p>
      <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-bold">
        {["#kaggle", "#papers", "#llms"].map((t) => <span key={t} className="rounded-full bg-bg/10 px-2.5 py-1">{t}</span>)}
      </div>
    </div>
  );
}

function DeckReplies() {
  return (
    <div className="lp-face card glass-strong space-y-2.5 p-4 text-left text-[13px]">
      <p className="px-1 text-[11px] font-extrabold tracking-wider text-faint uppercase">Replies</p>
      <div className="flex items-start gap-2">
        <Avatar id="b7" name="Omar N" size={28} />
        <p className="rounded-2xl rounded-tl-md bg-surface-3 px-3 py-2"><b>Omar</b> Count me in 🙋 I&apos;ll bring the graph problems</p>
      </div>
      <div className="flex items-start gap-2">
        <Avatar id="c3" name="Zoya H" size={28} />
        <p className="rounded-2xl rounded-tl-md bg-surface-3 px-3 py-2"><b>Zoya</b> Can we do DP too? 🙏</p>
      </div>
      <div className="flex items-center gap-2 pl-9 text-muted">
        <span className="lp-typing flex gap-1"><span /><span /><span /></span>
        <span className="text-xs font-semibold">Bilal is typing</span>
      </div>
    </div>
  );
}

const DECK = [
  { el: <DeckEvent />, depth: 300, deal: 0 },
  { el: <DeckAnnouncement />, depth: 220, deal: 1 },
  { el: <DeckPost />, depth: 120, deal: 2 },
  { el: <DeckClub />, depth: 230, deal: 1 },
  { el: <DeckReplies />, depth: 320, deal: 0 },
];

export default function Landing() {
  return (
    <div className={cn(serif.variable, "lp-root relative min-h-dvh overflow-x-clip")}>
      <ScrollEngine />
      <Cursor />

      {/* Preloader */}
      <div className="lp-loader" aria-hidden>
        <div className="flex h-full flex-col justify-between p-6 md:p-10">
          <div className="flex justify-between font-mono text-[11.5px] tracking-[0.16em] uppercase opacity-60">
            <span>Campus Connect</span>
            <span>CS Department · 2026</span>
          </div>
          <div>
            <div className="flex items-end justify-between gap-6">
              <p className="lp-loader-word text-[clamp(44px,9vw,140px)] leading-[0.88] font-semibold tracking-[-0.055em]">
                <span><span>Campus</span></span>
                <span><span className="lp-serif">Connect</span></span>
              </p>
              <span className="lp-loader-count text-[clamp(56px,12vw,190px)] leading-[0.8] font-semibold tracking-[-0.06em] tabular-nums" />
            </div>
            <div className="mt-6 h-px bg-current/15"><div className="lp-loader-bar h-px bg-current" /></div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <header className="lp-nav fixed inset-x-0 top-0 z-40 px-3 pt-3">
        <nav className="glass-strong mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-full pr-2 pl-3" aria-label="Main">
          <Logo />
          <div className="ml-6 hidden items-center gap-1 text-sm font-semibold text-ink-2 md:flex">
            {NAV.map(([l, h]) => (
              <a key={h} href={h} className="rounded-full px-3.5 py-2 transition-colors hover:text-ink"><Roll>{l}</Roll></a>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <Link href="/login" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-ink-2 hover:text-ink sm:inline-flex"><Roll>Sign in</Roll></Link>
            <Magnetic strength={0.25}>
              <LinkButton href="/signup" variant="primary"><Roll>Get started</Roll></LinkButton>
            </Magnetic>
          </div>
        </nav>
      </header>

      <main>
        {/* ---------- Hero ---------- */}
        <section data-fx="exit" className="lp-hero relative flex min-h-svh flex-col">
          <div className="lp-aurora" aria-hidden>
            <div className="lp-blob lp-blob-1" />
            <div className="lp-blob lp-blob-2" />
            <div className="lp-blob lp-blob-3" />
          </div>

          <div className="relative mx-auto w-full max-w-[1400px] px-5 pt-32 sm:px-8 md:pt-36">
            <div className="relative">
              <h1 className="lp-h1">
                <span className="lp-line"><span style={{ "--d": 0 } as Vars}>Where your</span></span>
                <span className="lp-line"><span style={{ "--d": 1 } as Vars}>department</span></span>
                <span className="lp-line"><span style={{ "--d": 2 } as Vars}>actually <em className="lp-serif lp-grad">talks.</em></span></span>
              </h1>

              <div
                className="lp-fade-in mt-8 flex max-w-md flex-col gap-6 lg:max-w-none lg:flex-row lg:items-center lg:justify-between xl:absolute xl:right-0 xl:bottom-[calc(var(--hs)*0.13)] xl:mt-0 xl:max-w-[320px] xl:flex-col xl:items-start"
                style={{ "--d": 600 } as Vars}
              >
                <p className="text-base leading-relaxed text-ink-2 text-pretty sm:text-[17px] lg:max-w-[460px] xl:max-w-none">
                  A calm, fast community for CS students. Join clubs, start discussions, and never miss what the HOD, Head CR or Head GR publish.
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:shrink-0">
                  <Magnetic>
                    <Link href="/signup" className="lp-cta">
                      <Roll>Join with your roll number</Roll>
                      <span className="lp-cta-icon"><ArrowUpRight weight="bold" /><ArrowUpRight weight="bold" /></span>
                    </Link>
                  </Magnetic>
                  <Link href="/login" className="text-sm font-bold underline decoration-line-strong decoration-2 underline-offset-[6px] hover:decoration-current">
                    <Roll>I have an account</Roll>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Fanned product cards: pinned to the bottom of the first screen, bleeding past it */}
          <div className="relative mx-auto mt-auto w-full max-w-[1400px] pt-10" aria-hidden>
            <HeroDeck className="lp-deck-box">
              {DECK.map(({ el, depth, deal }, i) => (
                <div key={i} className="lp-deal" style={{ "--i": i, "--deal": deal, zIndex: 10 - Math.abs(i - 2) } as Vars}>
                  <div className="lp-fan" style={{ "--depth": depth } as Vars}>
                    <div className="lp-bob">{el}</div>
                  </div>
                </div>
              ))}
            </HeroDeck>
          </div>
        </section>

        {/* ---------- Crossing marquee bands ---------- */}
        <section className="relative h-[300px] sm:h-[380px] md:h-[460px]" aria-hidden>
          <div className="lp-band lp-band-b">
            <VelocityMarquee speed={40} reverse>
              {["Join", "Post", "Vote", "Reply", "Pin", "Ask", "Share"].map((w, i) => (
                <span key={w} className="lp-band-item">
                  <span className={i % 2 ? "lp-serif" : "lp-outline"}>{w}</span>
                  <span className="opacity-40">·</span>
                </span>
              ))}
            </VelocityMarquee>
          </div>
          <div className="lp-band lp-band-a">
            <VelocityMarquee speed={55}>
              {["Clubs", "Discussions", "Announcements", "Events", "Moderators", "Notifications"].map((w, i) => (
                <span key={w} className="lp-band-item">
                  <span className={i % 2 ? "lp-serif" : ""}>{w}</span>
                  <Sparkles weight="fill" />
                </span>
              ))}
            </VelocityMarquee>
          </div>
        </section>

        {/* ---------- Manifesto ---------- */}
        <section id="idea" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 md:py-36">
          <Manifesto />
        </section>

        {/* ---------- Stacked feature cards ---------- */}
        <section id="features" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 md:pb-40">
          <div className="mb-12 flex flex-col justify-between gap-6 px-1 md:mb-16 md:flex-row md:items-end">
            <div>
              <Reveal as="h2" className="text-[clamp(44px,7vw,104px)] leading-[0.92] font-semibold tracking-[-0.055em]">
                <span className="lp-line"><span>Four things,</span></span>
                <span className="lp-line"><span style={{ "--d": 1 } as Vars}>done <em className="lp-serif">properly.</em></span></span>
              </Reveal>
            </div>
            <Reveal className="lp-up max-w-xs text-[15px] leading-relaxed text-muted md:pb-3">
              Everything a CS department talks about, in one calm feed. Scroll through it.
            </Reveal>
          </div>

          <div>
            <StackCard
              i={0}
              eyebrow="Clubs"
              className="card"
              tagClass="bg-surface-3"
              title={<>A club for every interest, <span className="lp-serif">or</span> start your own.</>}
              body="Explore, join and leave in one tap. Propose a new club and the Head CR approves it in minutes."
              tags={["Join in one tap", "Club requests", "Member lists"]}
              demo={
                <div className="w-full max-w-md space-y-2.5 rounded-[28px] bg-surface-2 p-3 ring-1 ring-line ring-inset sm:p-4">
                  {CLUBS.slice(0, 4).map((c, i) => (
                    <div key={c.name} className="flex items-center gap-3 rounded-[20px] bg-surface p-3 ring-1 ring-line ring-inset dark:bg-white/5">
                      <ClubIcon icon={c.icon} color={["lavender", "mint", "pink", "sky"][i]} size={42} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{c.name}</p>
                        <p className="text-xs text-muted">{c.members} members</p>
                      </div>
                      {i === 0
                        ? <span className="lp-join lp-join-label rounded-full px-3 py-1.5 text-xs font-bold" />
                        : <span className="rounded-full bg-surface-3 px-3 py-1.5 text-xs font-bold">Join</span>}
                    </div>
                  ))}
                  <div className="flex items-center gap-3 rounded-[20px] border border-dashed border-line-strong p-3">
                    <ClubIcon icon="cpu" color="mint" size={42} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">Robotics Society</p>
                      <p className="truncate text-xs text-muted">Requested by Hamza · Head CR reviewing</p>
                    </div>
                    <span className="lp-status rounded-full px-3 py-1.5 text-xs font-extrabold" />
                  </div>
                </div>
              }
            />

            <StackCard
              i={1}
              eyebrow="Discussions"
              className="tile-brand"
              tagClass="bg-white/15"
              title={<>Real discussions, <span className="lp-serif">not</span> group-chat noise.</>}
              body="Posts with links, images and files. Threaded replies, upvotes, bookmarks, and moderators who keep it tidy."
              tags={["Threads", "Upvotes", "Pins & locks"]}
              demo={
                <div className="w-full max-w-md space-y-2.5">
                  <div className="rounded-[24px] bg-white p-5 text-[#12132a] shadow-[0_30px_60px_-30px_rgb(10_10_40/0.6)]">
                    <div className="flex items-center gap-2.5 text-[13px]">
                      <Avatar id="a1" name="Ayesha K" size={32} />
                      <p><b>Ayesha K.</b> <span className="text-[#6b6e86]">in Coding Club · 2h</span></p>
                    </div>
                    <p className="mt-3 text-lg leading-snug font-semibold tracking-tight">Who&apos;s up for a DSA grind session before midterms? 🧠</p>
                    <div className="mt-4 flex items-center gap-2 text-[13px] font-bold">
                      <span className="flex items-center gap-1 rounded-full bg-[#5b4bff]/10 px-2.5 py-1.5 text-[#4433e0]">
                        <ArrowBigUp className="size-4 fill-current" /> <LiveCounter start={48} every={1800} />
                      </span>
                      <span className="flex items-center gap-1.5 rounded-full bg-[#12132a]/5 px-3 py-1.5 text-[#6b6e86]"><MessageCircle className="size-4" /> 16 replies</span>
                    </div>
                  </div>
                  {[["b7", "Omar N", "Count me in 🙋 I'll bring graph problems."], ["c3", "Zoya H", "Can we cover DP as well?"], ["d9", "Bilal R", "Booked Lab 3 from 2 to 5 ✅"]].map(([id, n, t], i) => (
                    <div key={id} className="lp-reply ml-6 flex items-start gap-2.5 rounded-[20px] rounded-tl-md bg-white/15 p-3 text-[13px] ring-1 ring-white/20 ring-inset" style={{ "--d": i } as Vars}>
                      <Avatar id={id} name={n} size={26} />
                      <p><b>{n.split(" ")[0]}</b> <span className="opacity-85">{t}</span></p>
                    </div>
                  ))}
                </div>
              }
            />

            <StackCard
              i={2}
              eyebrow="Announcements"
              className="tile-pop"
              tagClass="bg-pop-ink/10"
              title={<>Official word, <span className="lp-serif">the moment</span> it drops.</>}
              body="The HOD, Head CR and Head GR publish once. Every student gets a live notification and it stays pinned on their home feed."
              tags={["Live notifications", "Pinned on home", "Admin only"]}
              demo={
                <div className="w-full max-w-md">
                  <div className="rounded-[26px] bg-white/75 p-5 text-[#1b2400] ring-1 ring-white ring-inset">
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 place-items-center rounded-full bg-pop-ink text-pop"><Megaphone className="size-5" /></span>
                      <div>
                        <p className="text-[11px] font-extrabold tracking-wider uppercase opacity-60">Official · HOD</p>
                        <p className="text-[13px] font-semibold opacity-70">Mon, 1 Dec · 9:00 AM</p>
                      </div>
                      <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-pop-ink px-2.5 py-1 text-[11px] font-bold text-pop"><Pin className="size-3" /> Pinned</span>
                    </div>
                    <p className="mt-4 text-2xl leading-tight font-semibold tracking-tight">Midterm schedule published</p>
                    <p className="mt-1.5 text-sm opacity-70">Exams run 8–19 Dec. Seating plans are attached for every section.</p>
                  </div>
                  <div className="relative mt-3 h-[72px]">
                    {[["Holiday notice", "Head GR · 9:41 AM"], ["Lab timetable updated", "HOD · 11:02 AM"], ["Webathon results are out", "Head CR · 1:15 PM"]].map(([t, m]) => (
                      <div key={t} className="lp-notif absolute inset-x-0 top-0 flex items-center gap-3 rounded-[22px] bg-pop-ink p-3 text-pop">
                        <span className="grid size-10 place-items-center rounded-full bg-pop text-pop-ink"><Bell className="size-[18px]" /></span>
                        <span className="min-w-0"><span className="block truncate text-sm font-bold">{t}</span><span className="text-xs opacity-70">{m}</span></span>
                        <span className="ml-auto mr-1 size-2 rounded-full bg-pop" />
                      </div>
                    ))}
                  </div>
                </div>
              }
            />

            <StackCard
              i={3}
              eyebrow="Events"
              className="rounded-[32px] bg-ink text-bg"
              tagClass="bg-bg/10"
              title={<>Every event on <span className="lp-serif">one</span> calendar.</>}
              body="Contests, workshops and socials with date, time and venue. See what's next, RSVP, and look back at what you missed."
              tags={["Upcoming & past", "Venues", "RSVP"]}
              demo={
                <div className="w-full max-w-md space-y-3">
                  <div className="ticket flex overflow-hidden rounded-[24px] bg-bg text-ink" style={{ "--stub": "112px" } as Vars}>
                    <div className="grid w-[112px] shrink-0 place-items-center border-r-2 border-dashed border-line-strong bg-pop py-6 text-pop-ink">
                      <div className="text-center">
                        <p className="text-[52px] leading-[0.8] font-semibold tracking-[-0.06em]">04</p>
                        <p className="mt-1 text-xs font-extrabold tracking-[0.2em]">DEC</p>
                      </div>
                    </div>
                    <div className="min-w-0 flex-1 p-4">
                      <p className="text-[11px] font-extrabold tracking-wider text-faint uppercase">Coding Club · Contest</p>
                      <p className="mt-1 text-lg leading-tight font-semibold tracking-tight">Speed Programming Contest</p>
                      <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-muted"><MapPin className="size-3" /> Computer Lab 1 · 2:00 PM</p>
                      <span className="lp-going mt-3 inline-block rounded-full px-3 py-1.5 text-xs font-bold" />
                    </div>
                  </div>
                  <div className="rounded-[24px] bg-bg/[0.06] p-4 ring-1 ring-bg/10 ring-inset">
                    <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold">
                      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="pb-1 opacity-40">{d}</span>)}
                      {Array.from({ length: 14 }, (_, i) => i + 1).map((d) => (
                        <span
                          key={d}
                          className={cn(
                            "grid aspect-square place-items-center rounded-full",
                            d === 4 ? "lp-pulse bg-pop text-pop-ink" : [9, 12].includes(d) ? "bg-[image:var(--grad-brand)] text-white" : "opacity-50",
                          )}
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              }
            />
          </div>
        </section>

        {/* ---------- Pinned horizontal club rail ---------- */}
        <section id="clubs" data-fx="hscroll" className="lp-hs relative bg-ink text-bg">
          <div className="flex flex-col overflow-hidden py-24 [justify-content:safe_center] md:sticky md:top-0 md:h-dvh md:py-10">
            <div className="flex flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-end md:px-10">
              <div>
                <Reveal as="h2" className="text-[clamp(48px,min(8vw,13svh),128px)] leading-[0.9] font-semibold tracking-[-0.06em]">
                  <span className="lp-line"><span>Find your</span></span>
                  <span className="lp-line"><span style={{ "--d": 1 } as Vars}><em className="lp-serif lp-grad">people.</em></span></span>
                </Reveal>
              </div>
              <p className="max-w-xs text-[15px] leading-relaxed opacity-60 md:pb-4">
                Ten clubs and counting. Explore, join and leave in one tap. <span className="hidden md:inline">Keep scrolling →</span>
              </p>
            </div>

            <div className="mt-10 overflow-x-auto scrollbar-none md:overflow-visible">
              <div data-track className="flex w-max gap-4 px-5 pb-6 sm:px-8 md:gap-5 md:px-10">
                {CLUBS.map((c, i) => {
                  const Icon = ICONS[c.icon];
                  return (
                    <Tilt
                      key={c.name}
                      cursor="Join"
                      className="lp-club flex h-[400px] w-[280px] shrink-0 flex-col rounded-[32px] p-6 text-[#12132a] md:h-[min(460px,52svh)] md:w-[330px]"
                      style={{ background: c.bg, "--i": i } as Vars}
                    >
                      <div className="flex items-center justify-between font-mono text-xs font-medium tracking-wider">
                        <span>{String(i + 1).padStart(2, "0")} / {CLUBS.length}</span>
                        <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-[#12132a]" /> {c.members} members</span>
                      </div>
                      <span className="lp-club-icon mt-8 grid size-24 place-items-center rounded-[30px] bg-white/55 ring-1 ring-white/70 ring-inset md:size-28">
                        <Icon weight="duotone" className="size-12 md:size-14" />
                      </span>
                      <div className="mt-auto">
                        <p className="text-[30px] leading-[0.98] font-semibold tracking-[-0.045em] md:text-[34px]">{c.name}</p>
                        <p className="mt-2 text-sm opacity-70">{c.tag}</p>
                        <Link href="/signup" className="lp-club-join mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/60 px-4 py-2 text-[13px] font-bold">
                          Join club <ArrowRight className="size-3.5" />
                        </Link>
                      </div>
                    </Tilt>
                  );
                })}
                <Link
                  href="/signup"
                  className="lp-club group flex h-[400px] w-[280px] shrink-0 flex-col justify-between rounded-[32px] border-2 border-dashed border-bg/25 p-6 transition-colors hover:border-bg/60 md:h-[min(460px,52svh)] md:w-[330px]"
                  style={{ "--i": CLUBS.length } as Vars}
                >
                  <span className="font-mono text-xs tracking-wider opacity-60">11 / ∞</span>
                  <div>
                    <p className="text-[38px] leading-[0.95] font-semibold tracking-[-0.05em]">Start your <span className="lp-serif">own</span> club.</p>
                    <span className="mt-6 grid size-14 place-items-center rounded-full bg-pop text-pop-ink transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight weight="bold" className="size-6" /></span>
                  </div>
                </Link>
              </div>
            </div>

            <div className="mt-6 hidden items-center gap-4 px-10 font-mono text-xs opacity-70 md:flex">
              <span>01</span>
              <div className="h-px flex-1 bg-bg/20"><div className="lp-hs-bar h-px bg-bg" /></div>
              <span>{CLUBS.length + 1}</span>
            </div>
          </div>
        </section>

        {/* ---------- Trust & numbers ---------- */}
        <section id="trust" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 md:py-36">
          <div className="grid items-end gap-10 md:grid-cols-[1.25fr_1fr] md:gap-16">
            <Reveal as="h2" className="text-[clamp(40px,6vw,88px)] leading-[0.94] font-semibold tracking-[-0.055em]">
              <span className="lp-line"><span>Only CS students.</span></span>
              <span className="lp-line"><span style={{ "--d": 1 } as Vars}><em className="lp-serif">Verified</em> by roll</span></span>
              <span className="lp-line"><span style={{ "--d": 2 } as Vars}>number.</span></span>
            </Reveal>
            <Reveal className="lp-up">
              <Tilt className="card p-6" max={6}>
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-[image:var(--grad-brand)] text-white"><ShieldCheck className="size-5" /></span>
                  <div>
                    <p className="text-sm font-bold">Check your inbox</p>
                    <p className="text-xs text-muted">We sent a 6-digit code to your student email</p>
                  </div>
                </div>
                <div className="mt-5 flex gap-1.5">
                  {"482915".split("").map((d, i) => (
                    <span key={i} className="grid h-14 flex-1 place-items-center rounded-[16px] bg-surface-2 font-mono text-2xl font-bold ring-1 ring-line ring-inset">
                      <span className="lp-digit" style={{ "--i": i } as Vars}>{d}</span>
                    </span>
                  ))}
                </div>
              </Tilt>
            </Reveal>
          </div>

          <div className="mt-16 grid grid-cols-1 border-t border-line sm:grid-cols-3 md:mt-24">
            {([
              [3, "", "Admin roles", "HOD, Head CR and Head GR, with equal access."],
              [100, "%", "Role-checked", "Every permission is enforced in the database."],
              [24, "/7", "Live updates", "Realtime notifications for replies and news."],
            ] as const).map(([to, s, l, d], i) => (
              <Reveal key={l} delay={i * 90} className="lp-up border-line py-8 sm:border-l sm:px-8 sm:first:border-l-0 sm:first:pl-0">
                <p className="font-mono text-[11.5px] tracking-[0.16em] text-muted uppercase">{l}</p>
                <p className="mt-4 text-[clamp(64px,8vw,112px)] leading-[0.85] font-semibold tracking-[-0.06em]"><CountUp to={to} suffix={s} /></p>
                <p className="mt-4 max-w-[240px] text-sm text-muted">{d}</p>
              </Reveal>
            ))}
          </div>
        </section>
      </main>

      {/* ---------- CTA footer ---------- */}
      <footer className="relative overflow-hidden rounded-t-[40px] bg-ink text-bg md:rounded-t-[64px]">
        <div className="mx-auto max-w-6xl px-5 pt-24 sm:px-8 md:pt-32">
          <div className="flex flex-col justify-between gap-12 md:flex-row md:items-end">
            <Reveal as="h2" className="text-[clamp(46px,8vw,120px)] leading-[0.9] font-semibold tracking-[-0.058em]">
              <span className="lp-line"><span>Your department</span></span>
              <span className="lp-line"><span style={{ "--d": 1 } as Vars}>is <em className="lp-serif lp-grad">already</em></span></span>
              <span className="lp-line"><span style={{ "--d": 2 } as Vars}>talking.</span></span>
            </Reveal>
            <Magnetic strength={0.45} className="shrink-0 self-start md:self-end">
              <div className="relative isolate">
                <span className="lp-glow" aria-hidden />
                <Link href="/signup" className="lp-orb-btn">
                  <span className="flex flex-col items-center gap-2 text-center leading-tight">
                    <ArrowUpRight weight="bold" className="size-7" />
                    Create your<br />account
                  </span>
                </Link>
              </div>
            </Magnetic>
          </div>

          <div className="mt-20 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-bg/15 pt-6 text-sm">
            <div className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
              <Link href="/signup" className="opacity-80 hover:opacity-100"><Roll>Sign up</Roll></Link>
              <Link href="/login" className="opacity-80 hover:opacity-100"><Roll>Sign in</Roll></Link>
              <a href="#features" className="opacity-80 hover:opacity-100"><Roll>Features</Roll></a>
              <a href="#clubs" className="opacity-80 hover:opacity-100"><Roll>Clubs</Roll></a>
            </div>
            <p className="font-mono text-xs tracking-wider opacity-50">CS DEPARTMENT · WEBATHON 2026</p>
          </div>
        </div>

        <div data-fx="enter" className="lp-wordmark mt-10 select-none" aria-hidden>
          {"Campus Connect".split("").map((ch, i) => (
            <span key={i}><span style={{ "--i": i } as Vars} className={i >= 7 ? "lp-serif" : undefined}>{ch === " " ? " " : ch}</span></span>
          ))}
        </div>
      </footer>
    </div>
  );
}
