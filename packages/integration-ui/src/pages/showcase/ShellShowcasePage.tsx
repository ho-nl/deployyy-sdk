"use client"

import { LayersIcon, PanelRightOpenIcon, SaveIcon } from "lucide-react"
import { useState } from "react"

import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { useSidebar } from "@deployyy/ui/Sidebar"
import { toast } from "@deployyy/ui/lib/toast"

import { ConsolePage } from "../../shell/ConsolePage.tsx"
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

export function ShellShowcasePage() {
  const { toggleSidebar, folded } = useSidebar()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerSize, setDrawerSize] = useState<DrawerSize>("small")
  const [nestedOpen, setNestedOpen] = useState(false)
  const [dirty, setDirty] = useState(false)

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
    <ConsolePage width="base" title="Shell & Animations" saveBar={saveBar}>
      <SettingsCard
        title="Split & stacking drawers"
        description="Small drawers split cleanly beside the page on wide screens; medium/large drawers slide over with stacking depth."
      >
        <div className="flex flex-wrap gap-2">
          {(["small", "medium", "large"] as const).map((size) => (
            <Button
              key={size}
              variant={drawerOpen && drawerSize === size ? "default" : "outline"}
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
                The parent drawer dims slightly (`brightness-95`) and narrows by
                10cqw to show stacking depth.
              </p>
            </Section>
          </DrawerBody>
        </Drawer>
      </Drawer>
    </ConsolePage>
  )
}
