"use client"

import Link from "next/link"
import {
  CheckIcon,
  ChevronsUpDownIcon,
  LogOutIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
  UserIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { PopoverOrSheet } from "@deployyy/ui/PopoverOrSheet"
import { Separator } from "@deployyy/ui/Separator"
import { cn } from "@deployyy/ui/lib/utils"

export interface SwitcherTeam {
  slug: string
  displayName: string
  personal?: boolean
}

export interface SwitcherViewer {
  name: string
  email?: string
  avatarUrl?: string | null
}

/**
 * Bottom-left Team and Account switcher matching Deployyy Console's NavUser layout.
 */
export function AccountSwitcher({
  viewer,
  teams,
  activeTeamSlug,
  onTeamHref = (slug) => `/${slug}`,
  accountHref = "/~/account",
  createTeamHref = "/teams/new",
  canCreateTeam = true,
  signOutHref = "/api/auth/logout",
  className,
}: {
  viewer: SwitcherViewer
  teams: readonly SwitcherTeam[]
  activeTeamSlug?: string
  onTeamHref?: (slug: string) => string
  accountHref?: string
  createTeamHref?: string
  canCreateTeam?: boolean
  signOutHref?: string
  className?: string
}) {
  const { setTheme, resolvedTheme } = useTheme()
  const active = teams.find((t) => t.slug === activeTeamSlug) ?? teams[0]
  const label = active?.displayName ?? viewer.name
  const initials = label
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")

  const sortedTeams = [...teams].sort((a, b) => {
    if (Boolean(a.personal) !== Boolean(b.personal)) return a.personal ? -1 : 1
    return a.displayName.localeCompare(b.displayName)
  })

  return (
    <PopoverOrSheet
      title="Switch team"
      trigger={
        <button
          type="button"
          className={cn(
            "flex h-9 w-full items-center justify-between gap-2 rounded-popover px-2 text-left text-sm text-sidebar-accent-foreground transition-colors hover:bg-sidebar-hover",
            className
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-element bg-white/15 text-[11px] font-semibold">
              {initials || "D"}
            </span>
            <span className="truncate font-medium">{label}</span>
          </span>
          <ChevronsUpDownIcon className="size-3.5 shrink-0 text-sidebar-muted-foreground" />
        </button>
      }
      className="w-64 p-1.5"
    >
      <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
        Teams
      </div>
      <ul className="flex flex-col gap-0.5">
        {sortedTeams.map((team) => {
          const isCurrent = team.slug === active?.slug
          return (
            <li key={team.slug}>
              <Link
                prefetch={false}
                href={onTeamHref(team.slug)}
                className={cn(
                  "flex h-8 items-center justify-between gap-2 rounded-option px-2 text-sm hover:bg-accent hover:text-accent-foreground",
                  isCurrent && "bg-accent/70 font-medium"
                )}
              >
                <span className="truncate">{team.displayName}</span>
                {isCurrent ? <CheckIcon className="size-3.5 shrink-0" /> : null}
              </Link>
            </li>
          )
        })}
      </ul>
      {canCreateTeam ? (
        <Link
          prefetch={false}
          href={createTeamHref}
          className="mt-0.5 flex h-8 items-center gap-2 rounded-option px-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          <PlusIcon className="size-3.5" />
          <span>Create new team</span>
        </Link>
      ) : null}
      <Separator className="my-1.5" />
      <div className="flex flex-col gap-0.5">
        <Link
          prefetch={false}
          href={accountHref}
          className="flex h-8 items-center gap-2 rounded-option px-2 text-sm hover:bg-accent hover:text-accent-foreground"
        >
          <UserIcon className="size-3.5 text-muted-foreground" />
          <span className="truncate">{viewer.name}</span>
        </Link>
        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="flex h-8 w-full items-center gap-2 rounded-option px-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
        >
          <SunIcon className="hidden size-3.5 text-muted-foreground dark:inline" />
          <MoonIcon className="inline size-3.5 text-muted-foreground dark:hidden" />
          <span className="hidden dark:inline">Light theme</span>
          <span className="inline dark:hidden">Dark theme</span>
        </button>
        <a
          href={signOutHref}
          className="flex h-8 items-center gap-2 rounded-option px-2 text-sm hover:bg-accent hover:text-accent-foreground"
        >
          <LogOutIcon className="size-3.5 text-muted-foreground" />
          <span>Sign out</span>
        </a>
      </div>
    </PopoverOrSheet>
  )
}
