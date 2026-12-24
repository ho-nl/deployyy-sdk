"use client"

import Link from "next/link"
import {
  ArchiveIcon,
  BellIcon,
  CheckCheckIcon,
  CheckIcon,
  InboxIcon,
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

import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { LoaderPanel } from "@deployyy/ui/Loader"
import { PopoverOrSheet } from "@deployyy/ui/PopoverOrSheet"
import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { useSidebar } from "@deployyy/ui/Sidebar"
import { toast } from "@deployyy/ui/lib/toast"
import { cn } from "@deployyy/ui/lib/utils"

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
  const { folded, isMobile } = useSidebar()
  const label = unread ? `Notifications, ${unread} unread` : "Notifications"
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
      title="Notifications"
      className="w-[26rem] max-w-[calc(100vw-2rem)] p-0"
      trigger={button}
    >
      {children}
    </PopoverOrSheet>
  )
}

export function NotificationBell({ unread = 0 }: { unread?: number }) {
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
        <Suspense
          fallback={
            <div className="h-64">
              <LoaderPanel label="Loading notifications" />
            </div>
          }
        >
          <NotificationInbox onClose={() => setOpen(false)} />
        </Suspense>
      ) : null}
    </NotificationBellPopover>
  )
}

function NotificationInbox({ onClose }: { onClose: () => void }) {
  const { viewer } = useLazyLoadQuery<NotificationInboxQuery>(
    NotificationInboxQueryNode,
    {},
    { fetchPolicy: "store-and-network" }
  )
  if (!viewer) return null
  return <NotificationInboxList viewer={viewer} onClose={onClose} />
}

function NotificationInboxList({
  viewer,
  onClose,
}: {
  viewer: NotificationInbox_viewer$key
  onClose: () => void
}) {
  const [archived, setArchived] = useState(false)
  const [pending, startTransition] = useTransition()
  const { data, loadNext, hasNext, isLoadingNext, refetch } =
    usePaginationFragment(NotificationInbox_viewerNode, viewer)

  const [markRead] = useMutation<NotificationMarkReadMutation>(
    NotificationMarkReadMutationNode
  )
  const [markAllRead, markingAll] = useMutation<NotificationMarkAllReadMutation>(
    NotificationMarkAllReadMutationNode
  )
  const [archiveOne] = useMutation<NotificationArchiveMutation>(
    NotificationArchiveMutationNode
  )
  const [archiveAll, archivingAll] =
    useMutation<NotificationArchiveAllMutation>(
      NotificationArchiveAllMutationNode
    )

  const edges = data.notifications?.edges ?? []
  const unreadCount = data.notificationCounts?.unread ?? 0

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
    <div className="flex max-h-[32rem] flex-col">
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => switchTab(false)}
            className={cn(
              "rounded-element px-2.5 py-1 text-xs font-medium transition-colors",
              !archived
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Inbox {unreadCount > 0 ? `(${unreadCount})` : ""}
          </button>
          <button
            type="button"
            onClick={() => switchTab(true)}
            className={cn(
              "rounded-element px-2.5 py-1 text-xs font-medium transition-colors",
              archived
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Archived
          </button>
        </div>
        <div className="flex items-center gap-1">
          {!archived && unreadCount > 0 ? (
            <Button
              size="xs"
              variant="ghost"
              disabled={markingAll}
              onClick={() =>
                markAllRead({
                  variables: {},
                  onCompleted: () => switchTab(false),
                  onError: (e) => { toast.error(e.message) },
                })
              }
            >
              <CheckCheckIcon data-icon="inline-start" />
              Mark all read
            </Button>
          ) : null}
          {!archived && edges.length > 0 ? (
            <Button
              size="xs"
              variant="ghost"
              disabled={archivingAll}
              onClick={() =>
                archiveAll({
                  variables: {},
                  onCompleted: () => switchTab(false),
                  onError: (e) => { toast.error(e.message) },
                })
              }
            >
              <ArchiveIcon data-icon="inline-start" />
              Archive all
            </Button>
          ) : null}
        </div>
      </div>

      <ScrollArea className="min-h-0 flex-1" viewportClassName="max-h-[24rem]">
        {pending ? (
          <div className="py-10">
            <LoaderPanel label="Updating inbox" />
          </div>
        ) : edges.length === 0 ? (
          <div className="p-6">
            <EmptyState
              graphic={<InboxIcon aria-hidden />}
              heading={archived ? "No archived notifications" : "All caught up"}
              subheading={
                archived
                  ? "Archived notifications appear here."
                  : "New team and platform activity will show up here."
              }
            />
          </div>
        ) : (
          <ul className="divide-y divide-border-secondary">
            {edges.map(({ node }) => {
              if (!node) return null
              return (
                <li
                  key={node.id}
                  className={cn(
                    "group flex items-start gap-2.5 px-3 py-2.5 text-sm transition-colors hover:bg-muted/60",
                    !node.read && "bg-primary/[0.03]"
                  )}
                >
                  <span
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      node.read ? "bg-transparent" : "bg-primary"
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-medium text-foreground">
                        {node.title || node.kind || "Notification"}
                      </span>
                      {node.team ? (
                        <Badge variant="secondary" className="shrink-0 text-[10px]">
                          {node.team.displayName || node.team.slug}
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                      {node.body}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      <DateFormat date={node.createdAt} />
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    {!node.read ? (
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        aria-label="Mark read"
                        onClick={() =>
                          markRead({
                            variables: { ids: [node.id] },
                            onError: (e) => { toast.error(e.message) },
                          })
                        }
                      >
                        <CheckIcon className="size-3.5" />
                      </Button>
                    ) : null}
                    {!node.archived ? (
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        aria-label="Archive"
                        onClick={() =>
                          archiveOne({
                            variables: { ids: [node.id] },
                            onCompleted: () => switchTab(archived),
                            onError: (e) => { toast.error(e.message) },
                          })
                        }
                      >
                        <ArchiveIcon className="size-3.5" />
                      </Button>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        {hasNext ? (
          <div className="border-t border-border-secondary p-2 text-center">
            <Button
              size="xs"
              variant="ghost"
              loading={isLoadingNext}
              onClick={() => loadNext(20)}
            >
              Load more
            </Button>
          </div>
        ) : null}
      </ScrollArea>

      <div className="flex items-center justify-between border-t border-border px-3 py-2 text-xs">
        <Link
          href={ACCOUNT_NOTIFICATIONS_HREF}
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground"
        >
          Notification preferences
        </Link>
      </div>
    </div>
  )
}
