"use client"

import {
  CheckIcon,
  GlobeIcon,
  LogOutIcon,
  MoonIcon,
  PlusIcon,
  SettingsIcon,
  SunIcon,
  UsersIcon,
} from "lucide-react"
import Link from "@deployyy/ui/Link"
import { localized, useI18n, usePathname, useT } from "@deployyy/ui/I18n"
import { useRouter, useSearchParams } from "next/navigation"
import { useTheme } from "next-themes"
import { useState, useTransition, type ReactNode } from "react"

import { SIGN_OUT_HREF } from "@deployyy/integration-gateway/auth/href"
import { PopoverOrSheet } from "@deployyy/ui/PopoverOrSheet"
import { ScrollArea } from "@deployyy/ui/ScrollArea"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@deployyy/ui/Sidebar"
import { cn } from "@deployyy/ui/lib/utils"

import {
  ACCOUNT_HREF,
  ADMIN_TEAMS_HREF,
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

/** One team row in `NavUserMenu`. */
export interface NavUserTeamOption {
  id: string
  slug: string
  label: string
  icon: ReactNode
  personal?: boolean
}

/** An action link or button inside `NavUserMenu`. */
export interface NavUserAction {
  href?: string
  onClick?: () => void
}

const ROW =
  "flex h-8 w-full items-center gap-2.5 rounded-option px-2 text-left text-sm text-foreground transition-colors duration-150 hover:bg-muted [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"

const HEADING = "px-2 py-1 text-xs font-medium text-muted-foreground"

const ICON_SLOT = "flex size-6 shrink-0 items-center justify-center"

const TRIGGER_LABEL =
  "min-w-0 flex-1 truncate font-[450] transition-opacity duration-150 ease-emphasized motion-reduce:transition-none sidebar-folded:hidden"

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

/** Renders only in the open menu: `useSearchParams` in the shell makes a static page fail to build. */
function LanguageLinks() {
  const { languages, prefix } = useI18n()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  return languages
    .filter(({ code }) => `/${code}` !== prefix)
    .map(({ code, name }) => (
      // A full load: the layout of each language has its own `<html lang>`.
      <a
        key={code}
        href={`${localized(`/${code}`, pathname)}${search && `?${search}`}`}
        hrefLang={code}
        lang={code}
        data-testid="language"
        className={ROW}
      >
        <span className={ICON_SLOT}>
          <GlobeIcon />
        </span>
        {name}
      </a>
    ))
}

/**
 * Exact Console bottom-left team and account switcher beside an optional
 * trailing control such as `NotificationBell`.
 */
export function NavUserMenu({
  teams,
  activeTeamSlug,
  activeLabel,
  trigger,
  onPickTeam,
  createTeam,
  allTeams,
  account,
  signOut,
  trailing,
}: {
  teams: readonly NavUserTeamOption[]
  activeTeamSlug?: string
  activeLabel: string
  trigger: ReactNode
  onPickTeam: (slug: string) => void
  createTeam?: NavUserAction
  allTeams?: NavUserAction
  account?: NavUserAction
  signOut?: { href?: string; onClick?: () => void }
  trailing?: ReactNode
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const { folded, isMobile, setOpenMobile } = useSidebar()
  const { resolvedTheme, setTheme } = useTheme()

  const close = () => {
    setOpen(false)
    setOpenMobile(false)
  }

  const renderAction = (
    action: NavUserAction,
    icon: ReactNode,
    label: string,
    extraClass?: string,
    testId?: string
  ) =>
    action.href ? (
      <Link
        prefetch={false}
        href={action.href}
        data-testid={testId}
        className={cn(ROW, extraClass)}
        onClick={() => {
          close()
          action.onClick?.()
        }}
      >
        <span className={ICON_SLOT}>{icon}</span>
        <span>{label}</span>
      </Link>
    ) : (
      <button
        type="button"
        data-testid={testId}
        className={cn(ROW, extraClass)}
        onClick={() => {
          close()
          action.onClick?.()
        }}
      >
        <span className={ICON_SLOT}>{icon}</span>
        <span>{label}</span>
      </button>
    )

  return (
    <SidebarMenu>
      <SidebarMenuItem className="flex items-center gap-1.5 sidebar-folded:flex-col-reverse sidebar-folded:items-center sidebar-folded:gap-1.5 sidebar-folded:pt-1">
        <PopoverOrSheet
          open={open}
          onOpenChange={setOpen}
          side={folded ? "right" : "top"}
          align={folded ? "end" : "start"}
          sideOffset={8}
          hideDesktopHeader
          tooltip={folded && !isMobile ? activeLabel : undefined}
          tooltipClassName="dark bg-[#141414] text-sidebar-accent-foreground ring-1 ring-white/10"
          className="w-72 gap-0 p-1.5"
          title={activeLabel}
          trigger={
            <SidebarMenuButton
              size="lg"
              aria-label={folded ? activeLabel : undefined}
              data-testid="sidebar-user"
              className="min-w-0 flex-1 gap-2 px-1.5 aria-expanded:bg-sidebar-accent sidebar-folded:flex-none"
            >
              {trigger}
            </SidebarMenuButton>
          }
        >
          <div className="flex flex-col" data-testid="sidebar-user-menu">
            <div className={HEADING}>{t("Teams")}</div>
            <ScrollArea
              className="max-h-72"
              contentClassName="flex w-full flex-col gap-0.5"
            >
              {teams.map((team) => {
                const active = team.slug === activeTeamSlug
                return (
                  <button
                    key={team.id}
                    type="button"
                    aria-current={active || undefined}
                    data-testid={team.personal ? "personal-team" : undefined}
                    onClick={() => {
                      close()
                      onPickTeam(team.slug)
                    }}
                    className={cn(
                      ROW,
                      active && "bg-muted hover:bg-surface-active"
                    )}
                  >
                    {team.icon}
                    <span className="min-w-0 flex-1 truncate">
                      {team.label}
                    </span>
                    {active ? <CheckIcon className="text-foreground!" /> : null}
                  </button>
                )
              })}
            </ScrollArea>
            {createTeam
              ? renderAction(
                  createTeam,
                  <PlusIcon />,
                  t("Create new team"),
                  "mt-0.5"
                )
              : null}
            {allTeams
              ? renderAction(
                  allTeams,
                  <UsersIcon />,
                  t("All teams"),
                  "mt-0.5",
                  "all-teams"
                )
              : null}

            <div className="my-1.5 border-t border-border" />

            {account
              ? renderAction(
                  account,
                  <SettingsIcon />,
                  t("Account"),
                  undefined,
                  "manage-account"
                )
              : null}
            {/* The label switches with the `.dark` class: `resolvedTheme` is undefined until hydration. */}
            <button
              type="button"
              aria-label={t("Toggle theme")}
              data-testid="theme-toggle"
              className={ROW}
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              <span className={ICON_SLOT}>
                <MoonIcon className="dark:hidden" />
                <SunIcon className="hidden dark:block" />
              </span>
              <span className="dark:hidden">{t("Dark theme")}</span>
              <span className="hidden dark:inline">{t("Light theme")}</span>
            </button>
            <LanguageLinks />
            {signOut?.href ? (
              <a href={signOut.href} rel="nofollow" className={ROW}>
                <span className={ICON_SLOT}>
                  <LogOutIcon />
                </span>
                {t("Sign out")}
              </a>
            ) : signOut?.onClick ? (
              <button
                type="button"
                className={ROW}
                onClick={() => {
                  close()
                  signOut.onClick?.()
                }}
              >
                <span className={ICON_SLOT}>
                  <LogOutIcon />
                </span>
                {t("Sign out")}
              </button>
            ) : null}
          </div>
        </PopoverOrSheet>
        {trailing}
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export function NavUser({
  displayName,
  activeTeam,
  teams,
  unreadNotifications = 0,
  canCreateTeam = true,
  admin = false,
}: {
  displayName: string
  email?: string | null
  activeTeam?: NavUserTeam | null
  teams: readonly NavUserTeam[]
  unreadNotifications?: number
  canCreateTeam?: boolean
  admin?: boolean
}) {
  const { languages } = useI18n()
  const router = useRouter()
  const { homeHref } = usePlatformApp()
  const [, startTransition] = useTransition()

  // Personal team leads the list, matching Console's exact ordering.
  const ordered = [
    ...teams.filter((t) => t.personal),
    ...teams.filter((t) => !t.personal),
  ]

  const activeLabel = activeTeam
    ? activeTeam.displayName || activeTeam.slug
    : displayName

  const pickTeam = (slug: string) => {
    const target = homeHref ? homeHref(slug) : `/${encodeURIComponent(slug)}`
    // Without a language in the path, the app opens the team in its own language. The layout of each language needs a full load.
    if (languages.length) window.location.assign(target)
    else startTransition(() => router.push(target))
  }

  return (
    <NavUserMenu
      teams={ordered.map((team) => ({
        id: team.id,
        slug: team.slug,
        label: team.displayName || team.slug,
        personal: Boolean(team.personal),
        icon: (
          <TeamAvatar
            team={team}
            className="bg-foreground/10 text-foreground"
          />
        ),
      }))}
      activeTeamSlug={activeTeam?.slug}
      activeLabel={activeLabel}
      onPickTeam={pickTeam}
      createTeam={canCreateTeam ? { href: TEAM_CREATE_HREF } : undefined}
      allTeams={admin ? { href: ADMIN_TEAMS_HREF } : undefined}
      account={{ href: ACCOUNT_HREF }}
      signOut={{ href: SIGN_OUT_HREF }}
      trailing={<NotificationBell unread={unreadNotifications} />}
      trigger={
        <>
          <TeamAvatar team={activeTeam} />
          <span data-testid="sidebar-user-name" className={TRIGGER_LABEL}>
            {activeLabel}
          </span>
        </>
      }
    />
  )
}
