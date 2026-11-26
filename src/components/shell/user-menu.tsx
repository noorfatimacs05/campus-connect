"use client";

import Link from "next/link";
import { ChevronDown, LogOut, ShieldCheck, UserRound, Bookmark } from "@/components/ui/icons";
import { signOut } from "@/app/actions/auth";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown, DropdownContent, DropdownItem, DropdownSeparator, DropdownTrigger } from "@/components/ui/dropdown";
import { ThemeToggle } from "./theme-toggle";

export function UserMenu({ id, name, avatar, subtitle, isAdmin, compact }: { id: string; name: string; avatar?: string | null; subtitle: string; isAdmin: boolean; compact?: boolean }) {
  return (
    <Dropdown>
      <DropdownTrigger
        className={
          compact
            ? "rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent"
            : "flex w-full items-center gap-2.5 rounded-[20px] p-2 text-left transition-colors outline-none hover:bg-surface-3 data-[state=open]:bg-surface-3"
        }
        aria-label="Account menu"
      >
        <Avatar id={id} name={name} src={avatar} size={compact ? 34 : 36} />
        {!compact && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{name}</span>
              <span className="block truncate text-xs text-muted">{subtitle}</span>
            </span>
            <ChevronDown className="size-4 text-muted" />
          </>
        )}
      </DropdownTrigger>
      <DropdownContent align={compact ? "end" : "start"} className="w-60">
        <div className="px-2.5 pt-1.5 pb-2">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="truncate text-xs text-muted">{subtitle}</p>
        </div>
        <DropdownSeparator />
        <DropdownItem asChild>
          <Link href={`/u/${id}`}><UserRound /> Profile & settings</Link>
        </DropdownItem>
        <DropdownItem asChild>
          <Link href="/bookmarks"><Bookmark /> Saved posts</Link>
        </DropdownItem>
        {isAdmin && (
          <DropdownItem asChild>
            <Link href="/admin"><ShieldCheck /> Admin console</Link>
          </DropdownItem>
        )}
        <DropdownSeparator />
        <div className="flex items-center justify-between px-2.5 py-1.5 text-sm">
          <span className="text-ink-2">Theme</span>
          <ThemeToggle />
        </div>
        <DropdownSeparator />
        <DropdownItem danger onSelect={() => void signOut()}>
          <LogOut /> Sign out
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
