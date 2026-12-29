"use client"

import Link from "@deployyy/ui/Link"
import {
  ArchiveIcon,
  BellIcon,
  CheckCheckIcon,
  CircleAlertIcon,
  EllipsisIcon,
  HandIcon,
  InfoIcon,
  SettingsIcon,
  TriangleAlertIcon,
} from "lucide-react"
import {
  Suspense,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react"
import {
  useLazyLoadQuery,
  useMutation,
  usePaginationFragment,
  useSubscription,
} from "react-relay"

import { Button, ButtonLink } from "@deployyy/ui/Button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@deployyy/ui/DropdownMenu"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { LoaderPanel } from "@deployyy/ui/Loader"
import { PopoverOrSheet } from "@deployyy/ui/PopoverOrSheet"
import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { SectionBoundary } from "@deployyy/ui/SectionBoundary"
import { useSidebar } from "@deployyy/ui/Sidebar"
import { Tabs, TabsList, TabsTab } from "@deployyy/ui/Tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@deployyy/ui/Tooltip"
import { toast } from "@deployyy/ui/lib/toast"
import { cn } from "@deployyy/ui/lib/utils"
import { useT } from "@deployyy/ui/I18n"

import { DateFormat } from "../intl/DateTimeFormat.tsx"
import { ACCOUNT_NOTIFICATIONS_HREF } from "../context/PlatformAppContext.tsx"
import ShellNotificationUpdatesSubscriptionNode from "../__generated__/ShellNotificationUpdatesSubscription.graphql.ts"
import NotificationInboxQueryNode, {
  type NotificationInboxQuery,
} from "../__generated__/NotificationInboxQuery.graphql.ts"
import NotificationInbox_viewerNode, {
  type NotificationInbox_viewer$key,
} from "../__generated__/NotificationInbox_viewer.graphql.ts"
import NotificationMarkReadMutationNode, {
  type NotificationMarkReadMutation,
} from "../__generated__/NotificationMarkReadMutation.graphql.ts"
import NotificationMarkAllReadMutationNode, {
  type NotificationMarkAllReadMutation,
} from "../__generated__/NotificationMarkAllReadMutation.graphql.ts"
import NotificationArchiveMutationNode, {
  type NotificationArchiveMutation,
} from "../__generated__/NotificationArchiveMutation.graphql.ts"
import NotificationArchiveAllMutationNode, {
  type NotificationArchiveAllMutation,
} from "../__generated__/NotificationArchiveAllMutation.graphql.ts"

const SEVERITY = {
  INFO: {
    icon: InfoIcon,
    className: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  WARNING: {
    icon: TriangleAlertIcon,
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  ERROR: {
    icon: CircleAlertIcon,
    className: "bg-destructive/10 text-destructive",
  },
  ACTION: {
    icon: HandIcon,
    className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
} as const

/** Exact Console notification bell button and popover for the sidebar footer. */
export function NotificationBellPopover({
  unread = 0,
  loading = false,
  open,
  onOpenChange,
  children,
}: {
  unread?: number
  loading?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}) {
  const t = useT()
  const { folded, isMobile, setOpenMobile } = useSidebar()
  const label = unread ? t("Notifications, {unread} unread", { unread }) : t("Notifications")
  const button = (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      data-testid="notification-bell"
      loading={loading}
      className="relative h-[30px] w-8 shrink-0 rounded-popover text-sidebar-muted-foreground transition-[background-color,color,opacity,scale] duration-250 ease-emphasized hover:bg-sidebar-hover hover:text-sidebar-accent-foreground aria-expanded:bg-sidebar-accent aria-expanded:text-sidebar-accent-foreground motion-reduce:transition-none sidebar-folded:w-9"
    >
      <BellIcon />
      {unread > 0 ? (
        <span
          aria-hidden
          className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-sidebar"
        />
      ) : null}
    </Button>
  )
  return (
    <PopoverOrSheet
      open={open}
      onOpenChange={onOpenChange}
      side={folded ? "right" : "top"}
      align={folded ? "end" : "start"}
      sideOffset={8}
      tooltip={folded && !isMobile ? label : undefined}
      tooltipClassName="dark bg-[#141414] text-sidebar-accent-foreground ring-1 ring-white/10"
      title={t("Notifications")}
      className="w-[26rem] max-w-[calc(100vw-2rem)]"
      trigger={button}
    >
      <div
        className="contents"
        onClickCapture={(event) => {
          if (
            event.target instanceof Element &&
            event.target.closest("a[href]")
          ) {
            onOpenChange?.(false)
            setOpenMobile(false)
          }
        }}
      >
        {children}
      </div>
    </PopoverOrSheet>
  )
}

export function NotificationBell({ unread = 0 }: { unread?: number }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [liveUnread, setLiveUnread] = useState<number | null>(null)

  const subConfig = useMemo(
    () => ({
      subscription: ShellNotificationUpdatesSubscriptionNode,
      variables: {},
      onNext: (response: unknown) => {
        const next = (
          response as { viewerNotificationUpdates?: { unread?: number } }
        )?.viewerNotificationUpdates?.unread
        if (typeof next === "number") setLiveUnread(next)
      },
    }),
    []
  )
  useSubscription(subConfig)

  return (
    <NotificationBellPopover
      unread={liveUnread ?? unread}
      open={open}
      onOpenChange={setOpen}
    >
      {open ? (
        <SectionBoundary name={t("Notifications")}>
          <Suspense fallback={<LoaderPanel label={t("Loading notifications")} />}>
            <NotificationInbox />
          </Suspense>
        </SectionBoundary>
      ) : null}
    </NotificationBellPopover>
  )
}

function NotificationInbox() {
  const t = useT()
  const { viewer } = useLazyLoadQuery<NotificationInboxQuery>(
    NotificationInboxQueryNode,
    {},
    { fetchPolicy: "store-and-network" }
  )
  if (!viewer) {
    return (
      <EmptyState
        className="py-10"
        graphic={<BellIcon aria-hidden />}
        heading={t("No notifications")}
      />
    )
  }
  return <NotificationInboxList viewer={viewer} />
}

function NotificationInboxList({
  viewer,
}: {
  viewer: NotificationInbox_viewer$key
}) {
  const t = useT()
  const [archived, setArchived] = useState(false)
  const [pending, startTransition] = useTransition()
  const { data, loadNext, hasNext, isLoadingNext, refetch } =
    usePaginationFragment(NotificationInbox_viewerNode, viewer)

  const [markRead] = useMutation<NotificationMarkReadMutation>(
    NotificationMarkReadMutationNode
  )
  const [markAllRead, markingAllRead] =
    useMutation<NotificationMarkAllReadMutation>(
      NotificationMarkAllReadMutationNode
    )
  const [archiveOne, archiving] = useMutation<NotificationArchiveMutation>(
    NotificationArchiveMutationNode
  )
  const [archiveAll, archivingAll] =
    useMutation<NotificationArchiveAllMutation>(
      NotificationArchiveAllMutationNode
    )

  const edges = data.notifications?.edges ?? []
  const unreadCount = data.notificationCounts?.unread ?? 0

  const showFailure = (error: Error) => {
    toast.error(error.message)
  }

  const switchTab = (nextArchived: boolean) => {
    setArchived(nextArchived)
    startTransition(() => {
      refetch(
        { count: 20, cursor: null, filter: { archived: nextArchived } },
        { fetchPolicy: "network-only" }
      )
    })
  }

  return (
    <div
      className="flex w-full min-w-0 flex-col"
      data-testid="notification-inbox"
    >
      <Tabs
        value={archived ? "archive" : "inbox"}
        onValueChange={(value) => switchTab(value === "archive")}
      >
        <div className="flex items-center gap-1 pb-2">
          <TabsList className="mr-auto">
            <TabsTab value="inbox">
              {t("Inbox")}
              {unreadCount > 0 ? (
                <span className="rounded-full bg-muted px-1.5 text-xs text-foreground tabular-nums">
                  {unreadCount}
                </span>
              ) : null}
            </TabsTab>
            <TabsTab value="archive">{t("Archive")}</TabsTab>
          </TabsList>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("Mark all read")}
                  disabled={!unreadCount || markingAllRead}
                  onClick={() =>
                    markAllRead({
                      variables: {},
                      onCompleted: () => switchTab(archived),
                      onError: showFailure,
                    })
                  }
                />
              }
            >
              <CheckCheckIcon />
            </TooltipTrigger>
            <TooltipContent>{t("Mark all read")}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <ButtonLink
                  variant="ghost"
                  size="icon"
                  aria-label={t("Preferences")}
                  render={
                    <Link prefetch={false} href={ACCOUNT_NOTIFICATIONS_HREF} />
                  }
                />
              }
            >
              <SettingsIcon />
            </TooltipTrigger>
            <TooltipContent>{t("Preferences")}</TooltipContent>
          </Tooltip>
          {edges.length > 0 && !archived ? (
            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={t("More actions")}
                          disabled={archivingAll}
                        />
                      }
                    />
                  }
                >
                  <EllipsisIcon />
                </TooltipTrigger>
                <TooltipContent>{t("More actions")}</TooltipContent>
              </Tooltip>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() =>
                    archiveAll({
                      variables: {},
                      onCompleted: () => switchTab(archived),
                      onError: showFailure,
                    })
                  }
                >
                  {t("Archive all")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </Tabs>

      {edges.length > 0 ? (
        <ScrollArea
          className={cn("max-h-[min(32rem,60vh)]", pending && "opacity-60")}
        >
          <ul className="divide-y">
            {edges.map(({ node }) => {
              if (!node) return null
              const severity =
                (node.severity &&
                  SEVERITY[node.severity as keyof typeof SEVERITY]) ||
                SEVERITY.INFO
              const Icon = severity.icon
              return (
                <li
                  key={node.id}
                  className="group/notification relative flex gap-3 py-3 pr-2 has-[a:hover]:bg-muted/50"
                  data-testid="notification"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                      severity.className
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="grid min-w-0 flex-1 gap-0.5 text-sm">
                    <p
                      className={cn(
                        "truncate text-foreground",
                        !node.read && "font-medium"
                      )}
                      onClick={() => {
                        if (!node.read) {
                          markRead({
                            variables: { ids: [node.id] },
                            onError: showFailure,
                          })
                        }
                      }}
                    >
                      {node.title || node.kind || t("Notification")}
                      {node.actor ? ` ${t("by {actor}", { actor: node.actor })}` : null}
                    </p>
                    {node.body ? (
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {node.body}
                      </p>
                    ) : null}
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      {node.team?.displayName ? (
                        <span className="truncate">
                          {node.team.displayName}
                        </span>
                      ) : null}
                      <DateFormat
                        date={node.createdAt}
                        className="ml-auto shrink-0"
                      />
                    </p>
                  </div>
                  <div className="relative flex w-8 shrink-0 flex-col items-center gap-2">
                    {node.read ? null : (
                      <span
                        aria-label={t("Unread")}
                        className="mt-2 size-2 rounded-full bg-primary"
                      />
                    )}
                    {node.archived ? null : (
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              aria-label={t("Archive")}
                              disabled={archiving}
                              className="opacity-0 group-hover/notification:opacity-100 focus-visible:opacity-100"
                              onClick={() =>
                                archiveOne({
                                  variables: { ids: [node.id] },
                                  onCompleted: () => switchTab(archived),
                                  onError: showFailure,
                                })
                              }
                            />
                          }
                        >
                          <ArchiveIcon />
                        </TooltipTrigger>
                        <TooltipContent>{t("Archive")}</TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
          {hasNext ? (
            <div className="border-t border-border-secondary py-2 text-center">
              <Button
                size="xs"
                variant="ghost"
                loading={isLoadingNext}
                onClick={() => loadNext(20)}
              >
                {t("Load more")}
              </Button>
            </div>
          ) : null}
        </ScrollArea>
      ) : (
        <EmptyState
          className={cn("py-10", pending && "opacity-60")}
          graphic={<BellIcon aria-hidden />}
          heading={t("No notifications")}
        />
      )}
    </div>
  )
}
