"use client"

import Link from "@deployyy/ui/Link"
import {
  CheckIcon,
  LogOutIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
  UserIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"
import { PopoverOrSheet } from "@deployyy/ui/PopoverOrSheet"
import { Separator } from "@deployyy/ui/Separator"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@deployyy/ui/Sidebar"
import { cn } from "@deployyy/ui/lib/utils"
import { useT } from "@deployyy/ui/I18n"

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

const TRIGGER_LABEL =
  "min-w-0 flex-1 truncate font-[450] transition-opacity duration-150 ease-emphasized motion-reduce:transition-none sidebar-folded:hidden"

const ROW =
  "flex h-8 items-center gap-2.5 rounded-option px-2 text-left text-sm text-foreground transition-colors duration-150 hover:bg-muted [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"

/**
 * Bottom-left Team and Account switcher matching Deployyy Console's NavUser
 * layout and collapsed icon-rail behavior.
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
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const { folded, isMobile, setOpenMobile } = useSidebar()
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

  const close = () => {
    setOpen(false)
    setOpenMobile(false)
  }

  return (
    <SidebarMenu className={className}>
      <SidebarMenuItem>
        <PopoverOrSheet
          open={open}
          onOpenChange={setOpen}
          title={t("Switch team")}
          side={isMobile ? "bottom" : "right"}
          align="end"
          sideOffset={8}
          trigger={
            <SidebarMenuButton
              size="lg"
              tooltip={folded && !isMobile ? label : undefined}
              className="data-open:bg-sidebar-hover data-open:text-sidebar-accent-foreground"
            >
              <span className="flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-white/15 text-[11px] font-semibold text-sidebar-accent-foreground">
                {initials || "D"}
              </span>
              <span data-testid="sidebar-user-name" className={TRIGGER_LABEL}>
                {label}
              </span>
            </SidebarMenuButton>
          }
          className="w-64 p-1.5"
        >
          <div className="px-2 py-1 text-xs font-medium text-muted-foreground">
            {t("Teams")}
          </div>
          <ul className="flex flex-col gap-0.5">
            {sortedTeams.map((team) => {
              const isCurrent = team.slug === active?.slug
              return (
                <li key={team.slug}>
                  <Link
                    prefetch={false}
                    href={onTeamHref(team.slug)}
                    onClick={close}
                    className={cn(ROW, isCurrent && "bg-muted font-medium")}
                  >
                    <span className="min-w-0 flex-1 truncate">{team.displayName}</span>
                    {isCurrent ? <CheckIcon className="size-3.5 shrink-0 text-primary" /> : null}
                  </Link>
                </li>
              )
            })}
          </ul>
          {canCreateTeam ? (
            <Link
              prefetch={false}
              href={createTeamHref}
              onClick={close}
              className={cn(ROW, "mt-0.5 text-muted-foreground")}
            >
              <PlusIcon />
              <span>{t("Create new team")}</span>
            </Link>
          ) : null}
          <Separator className="my-1.5" />
          <div className="flex flex-col gap-0.5">
            <Link prefetch={false} href={accountHref} onClick={close} className={ROW}>
              <UserIcon />
              <span className="truncate">{viewer.name}</span>
            </Link>
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className={cn(ROW, "w-full")}
            >
              <SunIcon className="hidden dark:inline" />
              <MoonIcon className="inline dark:hidden" />
              <span className="hidden dark:inline">{t("Light theme")}</span>
              <span className="inline dark:hidden">{t("Dark theme")}</span>
            </button>
            <a href={signOutHref} className={ROW}>
              <LogOutIcon />
              <span>{t("Sign out")}</span>
            </a>
          </div>
        </PopoverOrSheet>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
