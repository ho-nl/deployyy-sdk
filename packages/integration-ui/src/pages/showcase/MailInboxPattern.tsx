"use client"

import {
  DownloadIcon,
  MailIcon,
  PaperclipIcon,
  PanelRightIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"

import { Button } from "@deployyy/ui/Button"
import { Card } from "@deployyy/ui/Card"
import { DataTable, type DataTableColumn } from "@deployyy/ui/DataTable"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogFormFooter,
  DialogHeader,
  DialogTitle,
} from "@deployyy/ui/Dialog"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { SearchInput } from "@deployyy/ui/SearchInput"
import { Tabs, TabsContent, TabsList, TabsTab } from "@deployyy/ui/Tabs"
import { ToggleGroup, ToggleGroupItem } from "@deployyy/ui/ToggleGroup"
import { FieldVariant } from "@deployyy/ui/form/fieldVariant"
import { SubmitButton } from "@deployyy/ui/form/formStatus"
import { EmailField } from "@deployyy/ui/form/textFields"
import { toast } from "@deployyy/ui/lib/toast"

import { Drawer, DrawerHeader } from "../../shell/Drawer.tsx"
import { LocationPart, LocationPath } from "../../shell/LocationPath.tsx"
import { Part } from "./Part.tsx"

type MailAttachment = {
  name: string
  contentType: string
  sizeLabel: string
}

type MailItem = {
  id: string
  toName: string
  to: string
  fromName: string
  from: string
  subject: string
  preview: string
  receivedLabel: string
  project: string
  projectColor: string
  environment: string
  files: readonly MailAttachment[]
  html: string
  text: string
  headers: readonly { name: string; value: string }[]
  source: string
}

const INITIAL_MAILS: readonly MailItem[] = [
  {
    id: "mail-1",
    toName: "Avery Example",
    to: "avery@acme.test",
    fromName: "Pulse Billing",
    from: "billing@pulse.app",
    subject: "Invoice #INV-2026-0142 is ready",
    preview:
      "Your December statement for Reach Digital (€142.80) has been issued and scheduled for automatic SEPA settlement.",
    receivedLabel: "12m ago",
    project: "Core Platform",
    projectColor: "bg-indigo-500",
    environment: "staging",
    files: [
      {
        name: "INV-2026-0142.pdf",
        contentType: "application/pdf",
        sizeLabel: "184 kB",
      },
    ],
    html: `<!doctype html><html><body style="font-family:Inter,system-ui,sans-serif;margin:0;padding:20px;color:#111827;font-size:14px;line-height:1.5">
      <h3 style="margin:0 0 8px;font-size:16px">Invoice #INV-2026-0142</h3>
      <p style="margin:0 0 12px;color:#4b5563">Hello Avery, your December usage statement for <strong>Reach Digital</strong> is ready.</p>
      <div style="border:1px solid #e5e7eb;border-radius:10px;padding:12px 14px;margin-bottom:14px;background:#f9fafb">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px"><span>Compute &amp; storage</span><strong>€117.60</strong></div>
        <div style="display:flex;justify-content:space-between;margin-bottom:4px"><span>CDN &amp; egress</span><strong>€25.20</strong></div>
        <div style="display:flex;justify-content:space-between;border-top:1px solid #e5e7eb;padding-top:6px;margin-top:6px"><span>Total due</span><strong>€142.80</strong></div>
      </div>
      <p style="margin:0;color:#6b7280;font-size:12px">Captured in staging mail catcher · no external mail was sent.</p>
    </body></html>`,
    text: `Invoice #INV-2026-0142\n\nHello Avery,\n\nYour December usage statement for Reach Digital (€142.80) is ready and scheduled for automatic SEPA settlement.\n\n- Compute & storage: €117.60\n- CDN & egress: €25.20\n- Total due: €142.80`,
    headers: [
      { name: "Message-ID", value: "<inv-2026-0142@mail.pulse.app>" },
      { name: "From", value: "Pulse Billing <billing@pulse.app>" },
      { name: "To", value: "Avery Example <avery@acme.test>" },
      { name: "Content-Type", value: "multipart/mixed; boundary=b1_inv0142" },
      { name: "X-Environment", value: "core-platform/web/staging" },
    ],
    source: `From: Pulse Billing <billing@pulse.app>\nTo: Avery Example <avery@acme.test>\nSubject: Invoice #INV-2026-0142 is ready\nDate: Thu, 24 Dec 2026 12:18:04 +0000\nMIME-Version: 1.0\nContent-Type: multipart/mixed; boundary="b1_inv0142"\n\n--b1_inv0142\nContent-Type: text/plain; charset=utf-8\n\nYour December statement for Reach Digital (€142.80) is ready.`,
  },
  {
    id: "mail-2",
    toName: "Jordan Patel",
    to: "jordan@acme.test",
    fromName: "Pulse Auth",
    from: "no-reply@pulse.app",
    subject: "You were invited to Website Relaunch",
    preview:
      "Paul invited you to join Website Relaunch as Maintainer. Accept your invitation within 7 days to access environments.",
    receivedLabel: "2h ago",
    project: "Website Relaunch",
    projectColor: "bg-emerald-500",
    environment: "preview",
    files: [],
    html: `<!doctype html><html><body style="font-family:Inter,system-ui,sans-serif;margin:0;padding:20px;color:#111827;font-size:14px;line-height:1.5">
      <h3 style="margin:0 0 8px;font-size:16px">Team invitation</h3>
      <p style="margin:0 0 12px;color:#4b5563">Paul invited you to collaborate on <strong>Website Relaunch</strong> as <strong>Maintainer</strong>.</p>
      <p style="margin:0;color:#6b7280;font-size:12px">Invitation link expires in 7 days.</p>
    </body></html>`,
    text: `Team invitation\n\nPaul invited you to join Website Relaunch as Maintainer.\nAccept within 7 days to access preview environments.`,
    headers: [
      { name: "Message-ID", value: "<invite-9831@mail.pulse.app>" },
      { name: "From", value: "Pulse Auth <no-reply@pulse.app>" },
      { name: "To", value: "Jordan Patel <jordan@acme.test>" },
      { name: "X-Environment", value: "website-relaunch/web/preview" },
    ],
    source: `From: Pulse Auth <no-reply@pulse.app>\nTo: Jordan Patel <jordan@acme.test>\nSubject: You were invited to Website Relaunch\nMIME-Version: 1.0\n\nPaul invited you to join Website Relaunch as Maintainer.`,
  },
  {
    id: "mail-3",
    toName: "Ops Alerts",
    to: "ops@acme.test",
    fromName: "Pulse Monitor",
    from: "alerts@pulse.app",
    subject: "Weekly backup digest: 14/14 snapshots verified",
    preview:
      "All scheduled PostgreSQL and object storage snapshots completed cleanly across eu-west with zero verification warnings.",
    receivedLabel: "Yesterday",
    project: "Mobile App v2",
    projectColor: "bg-amber-500",
    environment: "staging",
    files: [
      {
        name: "backup-report.csv",
        contentType: "text/csv",
        sizeLabel: "14.2 kB",
      },
      {
        name: "checksums.sha256",
        contentType: "text/plain",
        sizeLabel: "2.4 kB",
      },
    ],
    html: `<!doctype html><html><body style="font-family:Inter,system-ui,sans-serif;margin:0;padding:20px;color:#111827;font-size:14px;line-height:1.5">
      <h3 style="margin:0 0 8px;font-size:16px">Weekly backup digest</h3>
      <p style="margin:0;color:#4b5563">14 of 14 scheduled snapshots verified with matching SHA-256 manifests.</p>
    </body></html>`,
    text: `Weekly backup digest\n\n14 of 14 scheduled snapshots verified with matching SHA-256 manifests.`,
    headers: [
      { name: "Message-ID", value: "<backup-digest-51@mail.pulse.app>" },
      { name: "From", value: "Pulse Monitor <alerts@pulse.app>" },
      { name: "To", value: "Ops Alerts <ops@acme.test>" },
      { name: "X-Environment", value: "mobile-app-v2/api/staging" },
    ],
    source: `From: Pulse Monitor <alerts@pulse.app>\nTo: Ops Alerts <ops@acme.test>\nSubject: Weekly backup digest: 14/14 snapshots verified\n\n14 of 14 scheduled snapshots verified.`,
  },
]

function MailDetailView({
  mail,
  onForward,
  onDelete,
  inDrawer = false,
}: {
  mail: MailItem
  onForward: () => void
  onDelete: () => void
  inDrawer?: boolean
}) {
  const headerActions = (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      <Button type="button" variant="outline" onClick={onForward}>
        Forward
      </Button>
      <Button
        type="button"
        variant="outline"
        tone="critical"
        onClick={onDelete}
      >
        Delete
      </Button>
    </div>
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {inDrawer ? (
        <DrawerHeader>
          <h2 title={mail.subject} className="truncate">
            {mail.subject}
          </h2>
          {headerActions}
        </DrawerHeader>
      ) : (
        <div className="flex items-center gap-2 border-b border-border-secondary px-4 py-3">
          <h3 title={mail.subject} className="min-w-0 truncate text-sm font-medium">
            {mail.subject}
          </h3>
          {headerActions}
        </div>
      )}

      <div className="shrink-0 px-4 py-3 text-sm">
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 *:break-words [&>dt]:text-muted-foreground">
          <dt>From</dt>
          <dd>
            {mail.fromName}{" "}
            <span className="text-muted-foreground">{mail.from}</span>
          </dd>
          <dt>To</dt>
          <dd>
            {mail.toName}{" "}
            <span className="text-muted-foreground">{mail.to}</span>
          </dd>
          <dt>Received</dt>
          <dd>{mail.receivedLabel}</dd>
          <dt>Environment</dt>
          <dd>
            <LocationPath>
              <LocationPart
                label={mail.project}
                icon={
                  <span
                    className={`size-2 rounded-full ${mail.projectColor}`}
                  />
                }
              />
              <LocationPart label={mail.environment} />
            </LocationPath>
          </dd>
        </dl>
      </div>

      {mail.files.length ? (
        <ul aria-label="Attachments" className="grid shrink-0 px-2 pb-3">
          {mail.files.map((file) => (
            <li key={file.name}>
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start gap-2 font-normal"
                onClick={() => toast.info(`Downloaded ${file.name}`)}
              >
                <PaperclipIcon data-icon="inline-start" />
                <span className="min-w-0 flex-1 truncate text-left font-medium">
                  {file.name}
                </span>
                <span className="text-muted-foreground">
                  {file.contentType}
                </span>
                <span className="text-muted-foreground">{file.sizeLabel}</span>
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      <Tabs
        key={mail.id}
        defaultValue="html"
        className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-4"
      >
        <TabsList>
          <TabsTab value="html">HTML</TabsTab>
          <TabsTab value="text">Text</TabsTab>
          <TabsTab value="headers">Headers</TabsTab>
          <TabsTab value="source">Source</TabsTab>
        </TabsList>

        <TabsContent value="html" className="flex min-h-0 flex-1 flex-col">
          <iframe
            srcDoc={mail.html}
            sandbox="allow-popups allow-popups-to-escape-sandbox"
            title={`HTML preview of ${mail.subject}`}
            className="min-h-56 w-full flex-1 rounded-control border bg-white"
            style={{ colorScheme: "normal" }}
          />
        </TabsContent>

        <TabsContent value="text" className="flex min-h-0 flex-1 flex-col">
          <ScrollArea className="min-h-0 max-h-60">
            <pre className="font-sans text-sm break-words whitespace-pre-wrap">
              {mail.text}
            </pre>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="headers" className="flex min-h-0 flex-1 flex-col">
          <ScrollArea className="min-h-0 max-h-60">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
              {mail.headers.map((field) => (
                <div key={field.name} className="contents">
                  <dt className="text-muted-foreground">{field.name}</dt>
                  <dd className="break-all">{field.value}</dd>
                </div>
              ))}
            </dl>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="source" className="flex min-h-0 flex-1 flex-col">
          <ScrollArea className="min-h-0 max-h-60">
            <div className="mb-2 flex justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => toast.info(`Downloaded ${mail.id}.eml`)}
              >
                <DownloadIcon data-icon="inline-start" />
                Download
              </Button>
            </div>
            <pre className="font-mono text-xs break-all whitespace-pre-wrap">
              {mail.source}
            </pre>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  )
}

/**
 * Mail Inbox pattern extracted verbatim from Deployyy Console's `MailView.tsx` + `MailDetail.tsx`:
 * - Headerless `DataTable` (`[&_thead]:hidden`) with 3-line scannable message rows (`toName`/`to` + attachment + date, `subject` + `LocationPath`, 2-line preview).
 * - Side-by-side split reading pane (plus optional live Split `Drawer`) with `From`/`To`/`Received`/`Environment` metadata `<dl>`, attachment rows, and `HTML` / `Text` / `Headers` / `Source` tabs.
 * - Pill `Forward mail` Dialog and confirmed `Delete` Dialog with Toast `Undo`.
 */
export function MailInboxPattern() {
  const [mails, setMails] = useState<MailItem[]>(() => [...INITIAL_MAILS])
  const [selectedId, setSelectedId] = useState<string>(INITIAL_MAILS[0].id)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | "attachments">("all")
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [forwarding, setForwarding] = useState(false)
  const [removing, setRemoving] = useState(false)

  const forwardForm = useForm({
    defaultValues: { to: "paul@acme.test" },
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return mails.filter((mail) => {
      if (filter === "attachments" && mail.files.length === 0) return false
      if (!q) return true
      return [
        mail.toName,
        mail.to,
        mail.fromName,
        mail.from,
        mail.subject,
        mail.preview,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    })
  }, [mails, search, filter])

  const activeMail =
    filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null

  const columns: DataTableColumn<MailItem>[] = [
    {
      id: "mail",
      header: "Mail",
      enableSorting: false,
      cell: ({ row: { original: mail } }) => (
        <div className="grid gap-0.5 whitespace-normal">
          <span className="flex items-baseline gap-2">
            <button
              type="button"
              data-row-target
              onClick={() => setSelectedId(mail.id)}
              className="min-w-0 flex-1 truncate text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {mail.toName}{" "}
              <span className="text-muted-foreground">{mail.to}</span>
            </button>
            {mail.files.length ? (
              <PaperclipIcon
                aria-label={`${mail.files.length} ${mail.files.length === 1 ? "attachment" : "attachments"}`}
                className="size-3.5 shrink-0 self-center text-muted-foreground"
              />
            ) : null}
            <span className="shrink-0 text-xs text-muted-foreground">
              {mail.receivedLabel}
            </span>
          </span>
          <span className="flex items-baseline gap-2">
            <span className="min-w-0 flex-1 truncate">{mail.subject}</span>
            <span className="flex max-w-2/5 min-w-0 shrink-0 text-xs text-muted-foreground">
              <LocationPath>
                <LocationPart
                  label={mail.project}
                  icon={
                    <span
                      className={`size-1.5 rounded-full ${mail.projectColor}`}
                    />
                  }
                />
                <LocationPart label={mail.environment} />
              </LocationPath>
            </span>
          </span>
          <span className="line-clamp-2 text-xs text-muted-foreground">
            {mail.preview}
          </span>
        </div>
      ),
      meta: { primary: true, fill: true },
    },
  ]

  const handleDeleteConfirm = () => {
    if (!activeMail) return
    const deleted = activeMail
    const deletedIndex = mails.findIndex((m) => m.id === deleted.id)
    setMails((prev) => prev.filter((m) => m.id !== deleted.id))
    setRemoving(false)
    setDrawerOpen(false)
    toast.success(`Deleted ${deleted.subject}`, {
      action: (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setMails((prev) => {
              if (prev.some((m) => m.id === deleted.id)) return prev
              const next = [...prev]
              next.splice(Math.min(deletedIndex, next.length), 0, deleted)
              return next
            })
            setSelectedId(deleted.id)
          }}
        >
          Undo
        </Button>
      ),
    })
  }

  return (
    <Part
      name="Mail inbox (MailView & MailDetail split pattern)"
      use="headerless 3-line message list ([&_thead]:hidden) paired with a split reading pane or Drawer featuring metadata <dl>, attachments, HTML/Text/Headers/Source tabs, Pill Forward dialog, and confirmed Delete + Undo"
    >
      <div className="grid w-full max-w-[60rem] gap-3">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onValueChange={setSearch}
            aria-label="Search mail"
            placeholder="Search mail"
            className="max-w-xs"
          />
          <ToggleGroup
            aria-label="Mail filter"
            value={[filter]}
            onValueChange={(next: string[]) => {
              if (next[0] === "all" || next[0] === "attachments") {
                setFilter(next[0])
              }
            }}
          >
            <ToggleGroupItem value="all">All ({mails.length})</ToggleGroupItem>
            <ToggleGroupItem value="attachments">Attachments</ToggleGroupItem>
          </ToggleGroup>
          {activeMail ? (
            <Button
              type="button"
              variant="outline"
              className="ml-auto"
              onClick={() => setDrawerOpen(true)}
            >
              <PanelRightIcon data-icon="inline-start" />
              Open in split drawer
            </Button>
          ) : null}
        </div>

        {/* Two-pane Inbox split container */}
        <Card className="grid min-h-[28rem] grid-cols-1 divide-y divide-border-secondary overflow-hidden py-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:divide-x lg:divide-y-0">
          {/* Left pane: headerless message list */}
          <div className="min-w-0 overflow-hidden [&_table]:w-full [&_table]:table-fixed [&_thead]:hidden">
            <DataTable
              id="pattern-mail-inbox"
              columns={columns}
              data={filtered}
              getRowId={(mail) => mail.id}
              columnMenu={false}
              rowClassName="relative cursor-pointer"
              rowProps={(mail) => ({
                "aria-current": activeMail?.id === mail.id ? "true" : undefined,
              })}
              emptyLabel={
                <EmptyState
                  graphic={<MailIcon aria-hidden />}
                  heading="No mail"
                  subheading="Matching messages appear here as soon as they arrive."
                />
              }
            />
          </div>

          {/* Right pane: reading panel */}
          <div className="flex min-h-0 min-w-0 flex-col bg-background/40">
            {activeMail ? (
              <MailDetailView
                mail={activeMail}
                onForward={() => setForwarding(true)}
                onDelete={() => setRemoving(true)}
              />
            ) : (
              <EmptyState
                graphic={<MailIcon aria-hidden />}
                heading="Select a message"
                className="my-auto"
              />
            )}
          </div>
        </Card>

        {/* Live Console Split Drawer demonstration */}
        <Drawer
          open={drawerOpen && Boolean(activeMail)}
          onOpenChange={setDrawerOpen}
          label="Mail"
          size="small"
        >
          {activeMail ? (
            <MailDetailView
              mail={activeMail}
              inDrawer
              onForward={() => setForwarding(true)}
              onDelete={() => setRemoving(true)}
            />
          ) : null}
        </Drawer>

        {/* Pill Forward Dialog */}
        <Dialog open={forwarding} onOpenChange={setForwarding}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle icon={MailIcon}>Forward mail</DialogTitle>
              {activeMail ? (
                <DialogDescription>
                  Replies go to {activeMail.from}
                </DialogDescription>
              ) : null}
            </DialogHeader>
            <FieldVariant value="pill">
              <form
                noValidate
                className="grid gap-2"
                onSubmit={forwardForm.handleSubmit(({ to }) => {
                  setForwarding(false)
                  toast.success(`Forwarded to ${to}`)
                })}
              >
                <EmailField
                  control={forwardForm.control}
                  name="to"
                  label="To"
                  required
                />
                <DialogFormFooter
                  form={forwardForm}
                  submit={
                    <SubmitButton control={forwardForm.control}>
                      Forward
                    </SubmitButton>
                  }
                />
              </form>
            </FieldVariant>
          </DialogContent>
        </Dialog>

        {/* Mandatory Delete Confirmation Dialog */}
        <Dialog open={removing} onOpenChange={setRemoving}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle icon={MailIcon}>Delete mail?</DialogTitle>
              {activeMail ? (
                <DialogDescription>
                  Removes &ldquo;{activeMail.subject}&rdquo; from the inbox. You
                  can restore it immediately with Undo.
                </DialogDescription>
              ) : null}
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>
                Cancel
              </DialogClose>
              <Button
                type="button"
                tone="critical"
                onClick={handleDeleteConfirm}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Part>
  )
}
