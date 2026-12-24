"use client"

import Link from "next/link"
import {
  CheckIcon,
  ChevronsUpDownIcon,
  LogOutIcon,
  MonitorIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
  UserIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"

import { SIGN_OUT_HREF } from "@deployyy/integration-gateway/auth/href"
import { PopoverOrSheet } from "@deployyy/ui/PopoverOrSheet"
import { SidebarMenuButton, useSidebar } from "@deployyy/ui/Sidebar"
import { cn } from "@deployyy/ui/lib/utils"

import {
  ACCOUNT_HREF,
  TEAM_CREATE_HREF,
  usePlatformApp,
} from "../context/PlatformAppContext.tsx"
import { NotificationBell } from "./NotificationBell.tsx"

export interface NavUserTeam {
  id: string
  slug: string
  displayName?: string | null
  personal?: boolean | null
  icon?: string | null
}

const ROW =
  "flex h-8 items-center gap-2.5 rounded-option px-2 text-left text-sm text-foreground transition-colors duration-150 hover:bg-muted [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"

const HEADING = "px-2 py-1 text-xs font-medium text-muted-foreground"

function TeamAvatar({
  team,
  className,
}: {
  team?: NavUserTeam | null
  className?: string
}) {
  const label = team?.displayName || team?.slug || "T"
  const initials = label.slice(0, 2).toUpperCase()
  if (team?.icon) {
    return (
      <img
        src={team.icon}
        alt=""
        className={cn("size-6 shrink-0 rounded-[6px] object-cover", className)}
      />
    )
  }
  return (
    <span
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-white/10 text-[11px] font-semibold text-sidebar-accent-foreground",
        className
      )}
    >
      {initials}
    </span>
  )
}

export function NavUser({
  displayName,
  email,
  activeTeam,
  teams,
  unreadNotifications = 0,
  canCreateTeam = true,
}: {
  displayName: string
  email?: string | null
  activeTeam?: NavUserTeam | null
  teams: readonly NavUserTeam[]
  unreadNotifications?: number
  canCreateTeam?: boolean
}) {
  const { folded, isMobile, setOpenMobile } = useSidebar()
  const { homeHref } = usePlatformApp()
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = React.useState(false)

  const teamLabel = activeTeam?.displayName || activeTeam?.slug || displayName
  const resolvedHome = (slug: string) =>
    homeHref ? homeHref(slug) : `/${encodeURIComponent(slug)}`

  const trigger = (
    <SidebarMenuButton
      size="sm"
      tooltip={folded && !isMobile ? teamLabel : undefined}
      data-testid="nav-user-trigger"
      className="min-w-0 flex-1"
    >
      <TeamAvatar team={activeTeam} className="size-5 rounded-[5px]" />
      <span
        data-slot="sidebar-label"
        className="min-w-0 flex-1 truncate font-medium text-sidebar-accent-foreground"
      >
        {teamLabel}
      </span>
      <ChevronsUpDownIcon
        data-slot="sidebar-label"
        className="ml-auto size-3.5 shrink-0 text-sidebar-muted-foreground"
      />
    </SidebarMenuButton>
  )

  return (
    <div className="flex w-full items-center gap-1 sidebar-folded:flex-col sidebar-folded:items-center">
      <PopoverOrSheet
        open={open}
        onOpenChange={setOpen}
        side={folded ? "right" : "top"}
        align={folded ? "end" : "start"}
        sideOffset={8}
        title="Teams & Account"
        className="w-64 p-1.5"
        trigger={trigger}
      >
        <div className="flex flex-col gap-0.5">
          <div className="px-2 py-1.5">
            <div className="truncate text-sm font-medium text-foreground">
              {displayName}
            </div>
            {email ? (
              <div className="truncate text-xs text-muted-foreground">
                {email}
              </div>
            ) : null}
          </div>

          <div className="my-1 h-px bg-border" />

          <div className={HEADING}>Teams</div>
          <div className="flex max-h-56 flex-col gap-0.5 overflow-y-auto">
            {teams.map((team) => {
              const active = team.slug === activeTeam?.slug
              return (
                <Link
                  key={team.id}
                  href={resolvedHome(team.slug)}
                  onClick={() => {
                    setOpen(false)
                    setOpenMobile(false)
                  }}
                  className={cn(ROW, active && "bg-muted font-medium")}
                >
                  <TeamAvatar
                    team={team}
                    className="size-5 rounded-[5px] bg-foreground/10 text-foreground"
                  />
                  <span className="min-w-0 flex-1 truncate">
                    {team.displayName || team.slug}
                  </span>
                  {active ? (
                    <CheckIcon className="size-3.5 shrink-0 text-foreground" />
                  ) : null}
                </Link>
              )
            })}
            {canCreateTeam ? (
              <Link
                href={TEAM_CREATE_HREF}
                onClick={() => {
                  setOpen(false)
                  setOpenMobile(false)
                }}
                className={ROW}
              >
                <PlusIcon />
                <span>Create team</span>
              </Link>
            ) : null}
          </div>

          <div className="my-1 h-px bg-border" />

          <Link
            href={ACCOUNT_HREF}
            onClick={() => {
              setOpen(false)
              setOpenMobile(false)
            }}
            className={ROW}
          >
            <UserIcon />
            <span>Account settings</span>
          </Link>

          <div className="flex items-center justify-between px-2 py-1">
            <span className="text-xs text-muted-foreground">Theme</span>
            <div className="inline-flex items-center rounded-element bg-muted p-0.5">
              {(
                [
                  ["light", SunIcon, "Light"],
                  ["dark", MoonIcon, "Dark"],
                  ["system", MonitorIcon, "System"],
                ] as const
              ).map(([value, Icon, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-label={label}
                  onClick={() => setTheme(value)}
                  className={cn(
                    "flex size-6 items-center justify-center rounded-[5px] text-muted-foreground transition-colors hover:text-foreground",
                    theme === value && "bg-background text-foreground shadow-xs"
                  )}
                >
                  <Icon className="size-3.5" />
                </button>
              ))}
            </div>
          </div>

          <div className="my-1 h-px bg-border" />

          <a href={SIGN_OUT_HREF} className={ROW}>
            <LogOutIcon />
            <span>Sign out</span>
          </a>
        </div>
      </PopoverOrSheet>

      <NotificationBell unread={unreadNotifications} />
    </div>
  )
}
