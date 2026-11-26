import type { ComponentType, SVGProps } from "react";
import type { IconWeight } from "@phosphor-icons/react";
import { CUSTOM_ICONS, type IconDef } from "./custom-icons";
import { ArrowCounterClockwise as PhArrowCounterClockwise } from "@phosphor-icons/react/dist/ssr/ArrowCounterClockwise";
import { ArrowElbowDownRight as PhArrowElbowDownRight } from "@phosphor-icons/react/dist/ssr/ArrowElbowDownRight";
import { ArrowFatDown as PhArrowFatDown } from "@phosphor-icons/react/dist/ssr/ArrowFatDown";
import { ArrowFatUp as PhArrowFatUp } from "@phosphor-icons/react/dist/ssr/ArrowFatUp";
import { ArrowLeft as PhArrowLeft } from "@phosphor-icons/react/dist/ssr/ArrowLeft";
import { ArrowRight as PhArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { ArrowSquareOut as PhArrowSquareOut } from "@phosphor-icons/react/dist/ssr/ArrowSquareOut";
import { ArrowUp as PhArrowUp } from "@phosphor-icons/react/dist/ssr/ArrowUp";
import { ArrowUpRight as PhArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { ArrowsClockwise as PhArrowsClockwise } from "@phosphor-icons/react/dist/ssr/ArrowsClockwise";
import { ArrowsOut as PhArrowsOut } from "@phosphor-icons/react/dist/ssr/ArrowsOut";
import { Bell as PhBell } from "@phosphor-icons/react/dist/ssr/Bell";
import { BellRinging as PhBellRinging } from "@phosphor-icons/react/dist/ssr/BellRinging";
import { BookOpenText as PhBookOpenText } from "@phosphor-icons/react/dist/ssr/BookOpenText";
import { BookmarkSimple as PhBookmarkSimple } from "@phosphor-icons/react/dist/ssr/BookmarkSimple";
import { CalendarDots as PhCalendarDots } from "@phosphor-icons/react/dist/ssr/CalendarDots";
import { CalendarPlus as PhCalendarPlus } from "@phosphor-icons/react/dist/ssr/CalendarPlus";
import { Camera as PhCamera } from "@phosphor-icons/react/dist/ssr/Camera";
import { CaretDown as PhCaretDown } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { CaretLeft as PhCaretLeft } from "@phosphor-icons/react/dist/ssr/CaretLeft";
import { CaretRight as PhCaretRight } from "@phosphor-icons/react/dist/ssr/CaretRight";
import { CaretUp as PhCaretUp } from "@phosphor-icons/react/dist/ssr/CaretUp";
import { ChatCircle as PhChatCircle } from "@phosphor-icons/react/dist/ssr/ChatCircle";
import { Check as PhCheck } from "@phosphor-icons/react/dist/ssr/Check";
import { Checks as PhChecks } from "@phosphor-icons/react/dist/ssr/Checks";
import { ClipboardText as PhClipboardText } from "@phosphor-icons/react/dist/ssr/ClipboardText";
import { Clock as PhClock } from "@phosphor-icons/react/dist/ssr/Clock";
import { Code as PhCode } from "@phosphor-icons/react/dist/ssr/Code";
import { Compass as PhCompass } from "@phosphor-icons/react/dist/ssr/Compass";
import { Cpu as PhCpu } from "@phosphor-icons/react/dist/ssr/Cpu";
import { Crown as PhCrown } from "@phosphor-icons/react/dist/ssr/Crown";
import { DotsThreeVertical as PhDotsThreeVertical } from "@phosphor-icons/react/dist/ssr/DotsThreeVertical";
import { DownloadSimple as PhDownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { EnvelopeSimpleOpen as PhEnvelopeSimpleOpen } from "@phosphor-icons/react/dist/ssr/EnvelopeSimpleOpen";
import { Eye as PhEye } from "@phosphor-icons/react/dist/ssr/Eye";
import { EyeSlash as PhEyeSlash } from "@phosphor-icons/react/dist/ssr/EyeSlash";
import { FileText as PhFileText } from "@phosphor-icons/react/dist/ssr/FileText";
import { Fire as PhFire } from "@phosphor-icons/react/dist/ssr/Fire";
import { Flask as PhFlask } from "@phosphor-icons/react/dist/ssr/Flask";
import { GameController as PhGameController } from "@phosphor-icons/react/dist/ssr/GameController";
import { GlobeHemisphereWest as PhGlobeHemisphereWest } from "@phosphor-icons/react/dist/ssr/GlobeHemisphereWest";
import { Hash as PhHash } from "@phosphor-icons/react/dist/ssr/Hash";
import { Heart as PhHeart } from "@phosphor-icons/react/dist/ssr/Heart";
import { House as PhHouse } from "@phosphor-icons/react/dist/ssr/House";
import { ImageSquare as PhImageSquare } from "@phosphor-icons/react/dist/ssr/ImageSquare";
import { LinkSimple as PhLinkSimple } from "@phosphor-icons/react/dist/ssr/LinkSimple";
import { LockSimple as PhLockSimple } from "@phosphor-icons/react/dist/ssr/LockSimple";
import { LockSimpleOpen as PhLockSimpleOpen } from "@phosphor-icons/react/dist/ssr/LockSimpleOpen";
import { MagnifyingGlass as PhMagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { MapPin as PhMapPin } from "@phosphor-icons/react/dist/ssr/MapPin";
import { Megaphone as PhMegaphone } from "@phosphor-icons/react/dist/ssr/Megaphone";
import { Microphone as PhMicrophone } from "@phosphor-icons/react/dist/ssr/Microphone";
import { Monitor as PhMonitor } from "@phosphor-icons/react/dist/ssr/Monitor";
import { Moon as PhMoon } from "@phosphor-icons/react/dist/ssr/Moon";
import { MusicNotes as PhMusicNotes } from "@phosphor-icons/react/dist/ssr/MusicNotes";
import { Palette as PhPalette } from "@phosphor-icons/react/dist/ssr/Palette";
import { Paperclip as PhPaperclip } from "@phosphor-icons/react/dist/ssr/Paperclip";
import { PencilSimple as PhPencilSimple } from "@phosphor-icons/react/dist/ssr/PencilSimple";
import { PencilSimpleLine as PhPencilSimpleLine } from "@phosphor-icons/react/dist/ssr/PencilSimpleLine";
import { Plus as PhPlus } from "@phosphor-icons/react/dist/ssr/Plus";
import { Prohibit as PhProhibit } from "@phosphor-icons/react/dist/ssr/Prohibit";
import { PushPin as PhPushPin } from "@phosphor-icons/react/dist/ssr/PushPin";
import { PushPinSlash as PhPushPinSlash } from "@phosphor-icons/react/dist/ssr/PushPinSlash";
import { Robot as PhRobot } from "@phosphor-icons/react/dist/ssr/Robot";
import { RocketLaunch as PhRocketLaunch } from "@phosphor-icons/react/dist/ssr/RocketLaunch";
import { Shield as PhShield } from "@phosphor-icons/react/dist/ssr/Shield";
import { ShieldCheck as PhShieldCheck } from "@phosphor-icons/react/dist/ssr/ShieldCheck";
import { SignOut as PhSignOut } from "@phosphor-icons/react/dist/ssr/SignOut";
import { SlidersHorizontal as PhSlidersHorizontal } from "@phosphor-icons/react/dist/ssr/SlidersHorizontal";
import { Sparkle as PhSparkle } from "@phosphor-icons/react/dist/ssr/Sparkle";
import { SquaresFour as PhSquaresFour } from "@phosphor-icons/react/dist/ssr/SquaresFour";
import { Sun as PhSun } from "@phosphor-icons/react/dist/ssr/Sun";
import { Trash as PhTrash } from "@phosphor-icons/react/dist/ssr/Trash";
import { TrendUp as PhTrendUp } from "@phosphor-icons/react/dist/ssr/TrendUp";
import { Trophy as PhTrophy } from "@phosphor-icons/react/dist/ssr/Trophy";
import { User as PhUser } from "@phosphor-icons/react/dist/ssr/User";
import { UserMinus as PhUserMinus } from "@phosphor-icons/react/dist/ssr/UserMinus";
import { Users as PhUsers } from "@phosphor-icons/react/dist/ssr/Users";
import { Warning as PhWarning } from "@phosphor-icons/react/dist/ssr/Warning";
import { WarningCircle as PhWarningCircle } from "@phosphor-icons/react/dist/ssr/WarningCircle";
import { X as PhX } from "@phosphor-icons/react/dist/ssr/X";

/**
 * App icon set: Phosphor, wrapped under the names the codebase already uses.
 * Shape icons default to two-tone "duotone"; pure line glyphs (arrows, chevrons, X, plus)
 * default to "bold". Pass weight="fill" for active states.
 */
export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & { weight?: IconWeight; size?: number | string; strokeWidth?: number | string; mirrored?: boolean };
export type LucideIcon = ComponentType<IconProps>;
type PhosphorComponent = ComponentType<Omit<IconProps, "strokeWidth">>;

function make(Icon: PhosphorComponent, name: string, defaultWeight: IconWeight = "duotone"): LucideIcon {
  // strokeWidth is a lucide prop; Phosphor expresses thickness through weight instead.
  function AppIcon({ weight, size = 24, ...rest }: IconProps) {
    const { strokeWidth, ...props } = rest;
    void strokeWidth;
    return <Icon weight={weight ?? defaultWeight} size={size} aria-hidden={props["aria-label"] ? undefined : true} {...props} />;
  }
  AppIcon.displayName = name;
  return AppIcon;
}

/** Names drawn in-house (custom-icons.tsx): the top menu and everything on posts. Phosphor covers the rest. */
const CUSTOM = new Set([
  "House", "Compass", "Megaphone", "CalendarDays", "ShieldCheck", "Search", "Bell", "Plus",
  "ArrowBigUp", "ArrowBigDown", "MessageCircle", "Bookmark", "EllipsisVertical", "Pin", "PinOff", "Lock", "LockOpen",
  "Pencil", "PenLine", "Trash2", "ImagePlus", "ImageIcon", "Paperclip", "Link2", "Flame", "Sparkles", "TrendingUp",
]);

function makeCustom(def: IconDef, name: string): LucideIcon {
  function CustomIcon({ weight, size = 24, ...rest }: IconProps) {
    const { strokeWidth, mirrored, ...props } = rest;
    void strokeWidth;
    void mirrored;
    const solid = weight === "fill";
    const stroke = weight === "bold" ? 2.2 : weight === "light" || weight === "thin" ? 1.5 : 1.85;
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        // A `fill-current` class (e.g. an active vote) overrides this and fills the outline.
        fill={solid ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={props["aria-label"] ? undefined : true}
        {...props}
      >
        {def.tint && <g stroke="none" className="cc-accent" opacity={solid ? 1 : 0.24}>{def.tint}</g>}
        <g>{def.line}</g>
        {def.pop && !(solid && def.knock) && <g stroke="none" className="cc-accent">{def.pop}</g>}
        {solid && def.knock && <g style={{ fill: "var(--icon-knockout, var(--surface))", stroke: "var(--icon-knockout, var(--surface))" }} strokeWidth={0}>{def.knock}</g>}
      </svg>
    );
  }
  CustomIcon.displayName = name;
  return CustomIcon;
}

function pick(name: string, phosphor: LucideIcon): LucideIcon {
  return CUSTOM.has(name) && CUSTOM_ICONS[name] ? makeCustom(CUSTOM_ICONS[name], name) : phosphor;
}

export const ArrowBigDown = pick("ArrowBigDown", make(PhArrowFatDown as PhosphorComponent, "ArrowBigDown"));
export const ArrowBigUp = pick("ArrowBigUp", make(PhArrowFatUp as PhosphorComponent, "ArrowBigUp"));
export const ArrowLeft = pick("ArrowLeft", make(PhArrowLeft as PhosphorComponent, "ArrowLeft", "bold"));
export const ArrowRight = pick("ArrowRight", make(PhArrowRight as PhosphorComponent, "ArrowRight", "bold"));
export const ArrowUp = pick("ArrowUp", make(PhArrowUp as PhosphorComponent, "ArrowUp", "bold"));
export const ArrowUpRight = pick("ArrowUpRight", make(PhArrowUpRight as PhosphorComponent, "ArrowUpRight", "bold"));
export const Ban = pick("Ban", make(PhProhibit as PhosphorComponent, "Ban"));
export const Bell = pick("Bell", make(PhBell as PhosphorComponent, "Bell"));
export const BellRing = pick("BellRing", make(PhBellRinging as PhosphorComponent, "BellRing"));
export const BookOpen = pick("BookOpen", make(PhBookOpenText as PhosphorComponent, "BookOpen"));
export const Bookmark = pick("Bookmark", make(PhBookmarkSimple as PhosphorComponent, "Bookmark"));
export const Bot = pick("Bot", make(PhRobot as PhosphorComponent, "Bot"));
export const CalendarClock = pick("CalendarClock", make(PhCalendarDots as PhosphorComponent, "CalendarClock"));
export const CalendarDays = pick("CalendarDays", make(PhCalendarDots as PhosphorComponent, "CalendarDays"));
export const CalendarPlus = pick("CalendarPlus", make(PhCalendarPlus as PhosphorComponent, "CalendarPlus"));
export const Camera = pick("Camera", make(PhCamera as PhosphorComponent, "Camera"));
export const Check = pick("Check", make(PhCheck as PhosphorComponent, "Check", "bold"));
export const CheckCheck = pick("CheckCheck", make(PhChecks as PhosphorComponent, "CheckCheck", "bold"));
export const ChevronDown = pick("ChevronDown", make(PhCaretDown as PhosphorComponent, "ChevronDown", "bold"));
export const ChevronLeft = pick("ChevronLeft", make(PhCaretLeft as PhosphorComponent, "ChevronLeft", "bold"));
export const ChevronRight = pick("ChevronRight", make(PhCaretRight as PhosphorComponent, "ChevronRight", "bold"));
export const ChevronUp = pick("ChevronUp", make(PhCaretUp as PhosphorComponent, "ChevronUp", "bold"));
export const CircleAlert = pick("CircleAlert", make(PhWarningCircle as PhosphorComponent, "CircleAlert"));
export const ClipboardList = pick("ClipboardList", make(PhClipboardText as PhosphorComponent, "ClipboardList"));
export const Clock = pick("Clock", make(PhClock as PhosphorComponent, "Clock"));
export const Clock3 = pick("Clock3", make(PhClock as PhosphorComponent, "Clock3"));
export const CodeXml = pick("CodeXml", make(PhCode as PhosphorComponent, "CodeXml"));
export const Compass = pick("Compass", make(PhCompass as PhosphorComponent, "Compass"));
export const CornerDownRight = pick("CornerDownRight", make(PhArrowElbowDownRight as PhosphorComponent, "CornerDownRight", "bold"));
export const Cpu = pick("Cpu", make(PhCpu as PhosphorComponent, "Cpu"));
export const Crown = pick("Crown", make(PhCrown as PhosphorComponent, "Crown"));
export const Download = pick("Download", make(PhDownloadSimple as PhosphorComponent, "Download"));
export const EllipsisVertical = pick("EllipsisVertical", make(PhDotsThreeVertical as PhosphorComponent, "EllipsisVertical", "bold"));
export const ExternalLink = pick("ExternalLink", make(PhArrowSquareOut as PhosphorComponent, "ExternalLink"));
export const Eye = pick("Eye", make(PhEye as PhosphorComponent, "Eye"));
export const EyeOff = pick("EyeOff", make(PhEyeSlash as PhosphorComponent, "EyeOff"));
export const FileText = pick("FileText", make(PhFileText as PhosphorComponent, "FileText"));
export const Flame = pick("Flame", make(PhFire as PhosphorComponent, "Flame"));
export const FlaskConical = pick("FlaskConical", make(PhFlask as PhosphorComponent, "FlaskConical"));
export const Gamepad2 = pick("Gamepad2", make(PhGameController as PhosphorComponent, "Gamepad2"));
export const Globe = pick("Globe", make(PhGlobeHemisphereWest as PhosphorComponent, "Globe"));
export const Hash = pick("Hash", make(PhHash as PhosphorComponent, "Hash", "bold"));
export const Heart = pick("Heart", make(PhHeart as PhosphorComponent, "Heart"));
export const House = pick("House", make(PhHouse as PhosphorComponent, "House"));
export const ImageIcon = pick("ImageIcon", make(PhImageSquare as PhosphorComponent, "ImageIcon"));
export const ImagePlus = pick("ImagePlus", make(PhImageSquare as PhosphorComponent, "ImagePlus"));
export const LayoutGrid = pick("LayoutGrid", make(PhSquaresFour as PhosphorComponent, "LayoutGrid"));
export const Link2 = pick("Link2", make(PhLinkSimple as PhosphorComponent, "Link2", "bold"));
export const Lock = pick("Lock", make(PhLockSimple as PhosphorComponent, "Lock"));
export const LockOpen = pick("LockOpen", make(PhLockSimpleOpen as PhosphorComponent, "LockOpen"));
export const LogOut = pick("LogOut", make(PhSignOut as PhosphorComponent, "LogOut"));
export const MailCheck = pick("MailCheck", make(PhEnvelopeSimpleOpen as PhosphorComponent, "MailCheck"));
export const MapPin = pick("MapPin", make(PhMapPin as PhosphorComponent, "MapPin"));
export const Maximize2 = pick("Maximize2", make(PhArrowsOut as PhosphorComponent, "Maximize2", "bold"));
export const Megaphone = pick("Megaphone", make(PhMegaphone as PhosphorComponent, "Megaphone"));
export const MessageCircle = pick("MessageCircle", make(PhChatCircle as PhosphorComponent, "MessageCircle"));
export const Mic = pick("Mic", make(PhMicrophone as PhosphorComponent, "Mic"));
export const Monitor = pick("Monitor", make(PhMonitor as PhosphorComponent, "Monitor"));
export const Moon = pick("Moon", make(PhMoon as PhosphorComponent, "Moon"));
export const Music = pick("Music", make(PhMusicNotes as PhosphorComponent, "Music"));
export const Palette = pick("Palette", make(PhPalette as PhosphorComponent, "Palette"));
export const Paperclip = pick("Paperclip", make(PhPaperclip as PhosphorComponent, "Paperclip"));
export const PenLine = pick("PenLine", make(PhPencilSimpleLine as PhosphorComponent, "PenLine"));
export const Pencil = pick("Pencil", make(PhPencilSimple as PhosphorComponent, "Pencil"));
export const Pin = pick("Pin", make(PhPushPin as PhosphorComponent, "Pin"));
export const PinOff = pick("PinOff", make(PhPushPinSlash as PhosphorComponent, "PinOff"));
export const Plus = pick("Plus", make(PhPlus as PhosphorComponent, "Plus", "bold"));
export const RefreshCw = pick("RefreshCw", make(PhArrowsClockwise as PhosphorComponent, "RefreshCw", "bold"));
export const Rocket = pick("Rocket", make(PhRocketLaunch as PhosphorComponent, "Rocket"));
export const RotateCcw = pick("RotateCcw", make(PhArrowCounterClockwise as PhosphorComponent, "RotateCcw", "bold"));
export const Search = pick("Search", make(PhMagnifyingGlass as PhosphorComponent, "Search"));
export const Settings2 = pick("Settings2", make(PhSlidersHorizontal as PhosphorComponent, "Settings2"));
export const Shield = pick("Shield", make(PhShield as PhosphorComponent, "Shield"));
export const ShieldCheck = pick("ShieldCheck", make(PhShieldCheck as PhosphorComponent, "ShieldCheck"));
export const Sparkles = pick("Sparkles", make(PhSparkle as PhosphorComponent, "Sparkles"));
export const Sun = pick("Sun", make(PhSun as PhosphorComponent, "Sun"));
export const Trash2 = pick("Trash2", make(PhTrash as PhosphorComponent, "Trash2"));
export const TrendingUp = pick("TrendingUp", make(PhTrendUp as PhosphorComponent, "TrendingUp", "bold"));
export const TriangleAlert = pick("TriangleAlert", make(PhWarning as PhosphorComponent, "TriangleAlert"));
export const Trophy = pick("Trophy", make(PhTrophy as PhosphorComponent, "Trophy"));
export const UserMinus = pick("UserMinus", make(PhUserMinus as PhosphorComponent, "UserMinus"));
export const UserRound = pick("UserRound", make(PhUser as PhosphorComponent, "UserRound"));
export const Users = pick("Users", make(PhUsers as PhosphorComponent, "Users"));
export const X = pick("X", make(PhX as PhosphorComponent, "X", "bold"));
