"use client"

import Link from "next/link"
import { ArrowLeftIcon, LayersIcon, PanelRightOpenIcon, SaveIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { Badge } from "@deployyy/ui/Badge"
import { BrandMark } from "@deployyy/ui/BrandMark"
import { Button } from "@deployyy/ui/Button"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@deployyy/ui/Sidebar"
import { toast } from "@deployyy/ui/lib/toast"

import { ConsolePage } from "../../shell/ConsolePage.tsx"
import { ConsolePanels } from "../../shell/ConsolePanels.tsx"
import { ConsoleTopbar } from "../../shell/ConsoleTopbar.tsx"
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerSections,
  Fact,
  Facts,
  Section,
  type DrawerSize,
} from "../../shell/Drawer.tsx"

function ShellShowcaseInner({ backHref }: { backHref: string }) {
  const { toggleSidebar, folded, setReady } = useSidebar()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerSize, setDrawerSize] = useState<DrawerSize>("small")
  const [nestedOpen, setNestedOpen] = useState(false)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    setReady()
  }, [setReady])

  const saveBar = dirty ? (
    <div
      role="region"
      aria-label="Unsaved changes"
      className="dark flex items-center gap-2 rounded-container bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-lg ring-1 ring-white/10"
    >
      <span className="pr-2 font-medium whitespace-nowrap">
        Unsaved changes
      </span>
      <Button size="sm" variant="secondary" onClick={() => setDirty(false)}>
        Discard
      </Button>
      <Button
        size="sm"
        onClick={() => {
          setDirty(false)
          toast.success("Changes saved")
        }}
      >
        Save
      </Button>
    </div>
  ) : null

  return (
    <>
      <Sidebar collapsible="icon">
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 overflow-hidden px-3">
          <div className="group/brand relative flex min-w-0 items-center gap-1.5">
            <div className="relative flex size-9 shrink-0 items-center justify-center">
              <Link
                prefetch={false}
                href={backHref}
                aria-label="Back to Components"
                className="flex size-9 items-center justify-center rounded-popover"
              >
                <BrandMark className="h-6 w-auto" />
              </Link>
              <SidebarTrigger
                direction="expand"
                tooltip="Expand navigation"
                shortcut={["⌘", "B"]}
                className="pointer-events-none absolute inset-0 m-auto hidden scale-75 opacity-0 blur-[2px] md:inline-flex sidebar-folded:pointer-events-auto sidebar-folded:group-hover/brand:scale-100 sidebar-folded:group-hover/brand:opacity-100 sidebar-folded:group-hover/brand:blur-none"
              />
            </div>
            <Link
              prefetch={false}
              href={backHref}
              className="flex min-w-0 items-center gap-1.5 rounded-popover px-1.5 py-1 text-sm font-semibold tracking-tight text-sidebar-accent-foreground hover:bg-sidebar-hover sidebar-folded:pointer-events-none sidebar-folded:invisible sidebar-folded:opacity-0"
            >
              <ArrowLeftIcon className="size-3.5 shrink-0 text-sidebar-muted-foreground" />
              <span className="truncate">Shell preview</span>
            </Link>
          </div>
          <SidebarTrigger
            direction="collapse"
            tooltip="Collapse navigation"
            shortcut={["⌘", "B"]}
            className="hidden shrink-0 md:inline-flex sidebar-folded:pointer-events-none sidebar-folded:invisible sidebar-folded:scale-75 sidebar-folded:opacity-0 sidebar-folded:blur-[2px]"
          />
        </div>
        <SidebarContent className="relative px-3 pt-1">
          <SidebarGroup className="py-1">
            <SidebarMenu className="gap-0.5">
              <SidebarMenuItem>
                <SidebarMenuButton isActive tooltip="Shell & Animations">
                  <LayersIcon className="size-4 shrink-0" />
                  <span data-slot="sidebar-label">Shell &amp; Animations</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Components"
                  render={<Link prefetch={false} href="/debug/components" />}
                >
                  <PanelRightOpenIcon className="size-4 shrink-0" />
                  <span data-slot="sidebar-label">Components</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <ConsolePanels header={<ConsoleTopbar />}>
        <ConsolePage width="base" title="Shell & Animations" saveBar={saveBar}>
          <SettingsCard
            title="Split & stacking drawers"
            description="Small drawers split cleanly beside the page on wide screens; medium/large drawers slide over with stacking depth."
          >
            <div className="flex flex-wrap gap-2">
              {(["small", "medium", "large"] as const).map((size) => (
                <Button
                  key={size}
                  variant={
                    drawerOpen && drawerSize === size ? "default" : "outline"
                  }
                  onClick={() => {
                    setDrawerSize(size)
                    setDrawerOpen(true)
                  }}
                >
                  <PanelRightOpenIcon data-icon="inline-start" />
                  Open {size} drawer
                </Button>
              ))}
            </div>
          </SettingsCard>

          <SettingsCard
            title="Sidebar & SaveBar"
            description="Test the 250ms ease-emphasized sidebar collapse (⌘B) and top-bar floating SaveBar."
          >
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={toggleSidebar}>
                {folded ? "Expand sidebar (⌘B)" : "Collapse sidebar (⌘B)"}
              </Button>
              <Button
                variant={dirty ? "secondary" : "outline"}
                onClick={() => setDirty((d) => !d)}
              >
                <SaveIcon data-icon="inline-start" />
                {dirty ? "Hide SaveBar" : "Preview SaveBar"}
              </Button>
            </div>
          </SettingsCard>

          <Drawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            label="Shell showcase drawer"
            size={drawerSize}
          >
            <DrawerHeader>
              <span className="truncate">Inspect resource ({drawerSize})</span>
              <Badge variant="secondary">{drawerSize}</Badge>
            </DrawerHeader>
            <DrawerBody>
              <DrawerSections>
                <Section
                  title="Layout behavior"
                  description="Matches Deployyy Console's exact split-panel and stacking geometry."
                >
                  <Facts>
                    <Fact term="Size">{drawerSize}</Fact>
                    <Fact term="Split mode">
                      {drawerSize === "small"
                        ? "Splits beside page when viewport fits"
                        : "Slides over page with backdrop"}
                    </Fact>
                  </Facts>
                </Section>
                <Section title="Stacking">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setNestedOpen(true)}
                  >
                    <LayersIcon data-icon="inline-start" />
                    Open nested drawer
                  </Button>
                </Section>
              </DrawerSections>
            </DrawerBody>

            <Drawer
              open={nestedOpen}
              onOpenChange={setNestedOpen}
              label="Nested drawer"
              size="small"
            >
              <DrawerHeader>Nested drawer</DrawerHeader>
              <DrawerBody>
                <Section title="Stacked panel">
                  <p className="text-sm text-muted-foreground">
                    The parent drawer dims slightly and narrows by 10cqw to show
                    stacking depth.
                  </p>
                </Section>
              </DrawerBody>
            </Drawer>
          </Drawer>
        </ConsolePage>
      </ConsolePanels>
    </>
  )
}

export function ShellShowcasePage({ backHref = "/debug/components" }: { backHref?: string }) {
  return (
    <SidebarProvider className="h-dvh overflow-hidden bg-sidebar [--console-topbar-height:3.5rem]">
      <ShellShowcaseInner backHref={backHref} />
    </SidebarProvider>
  )
}
