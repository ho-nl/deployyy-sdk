#!/usr/bin/env node
/**
 * Prunes the full Console GraphQL schema (`src/platform.full.schema.graphql`)
 * down to the clean Platform-only schema (`src/platform.schema.graphql`) shared
 * across all Deployyy ecosystem SaaS applications.
 *
 * Strips Console-hosting types/fields (projects, apps, environments, backups,
 * variables, recipes, workspaces, Loki/Prometheus, GitHub) while keeping all
 * shared Platform capabilities (Viewer, Teams, Members, Access Requests,
 * Audit, Notifications, TableViews, Billing/Lago/Mollie, Product Plans,
 * Super Admin, and Node/Subscriptions).
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import {
  buildASTSchema,
  isEnumType,
  isInputObjectType,
  isInterfaceType,
  isObjectType,
  isScalarType,
  isUnionType,
  Kind,
  parse,
  print,
  printSchema,
} from "graphql"

const dir = path.dirname(fileURLToPath(import.meta.url))
const srcDir = path.resolve(dir, "../src")
const inputPath = path.join(srcDir, "platform.full.schema.graphql")
const outputPath = path.join(srcDir, "platform.schema.graphql")

const KEEP_FIELDS = {
  Query: new Set([
    "viewer",
    "team",
    "node",
    "billingProductPlans",
  ]),
  Mutation: new Set([
    // Table views
    "tableViewCreate",
    "tableViewDelete",
    "tableViewUpdate",
    // Teams & Members
    "teamCreate",
    "teamUpdate",
    "teamSuspend",
    "teamResume",
    "teamDeletionRequest",
    "teamDeletionCancel",
    "teamLegalAccept",
    "teamSupportRequestCreate",
    "teamAccessApprove",
    "teamAccessDecline",
    "teamAccessRequest",
    "teamMemberInvite",
    "teamMemberInvitationResend",
    "teamMemberRemove",
    "teamMemberRoleChange",
    // Team Billing & Budget
    "teamBillingAccept",
    "teamBillingInvoicePay",
    "teamBillingPaymentMethodDefault",
    "teamBillingPaymentMethodRemove",
    "teamBillingPaymentSetup",
    "teamBillingProfileUpdate",
    "teamBudgetRemove",
    "teamBudgetUpdate",
    "teamProductPlanChange",
    // Viewer Account, Auth & Notifications
    "viewerPersonalTeamCreate",
    "viewerProfileUpdate",
    "viewerEmailSet",
    "viewerEmailVerify",
    "viewerEmailVerificationResend",
    "viewerPasswordSet",
    "viewerPasskeyStart",
    "viewerPasskeyVerify",
    "viewerPasskeyRemove",
    "viewerTotpStart",
    "viewerTotpVerify",
    "viewerTotpRemove",
    "viewerOtpEmailAdd",
    "viewerOtpEmailRemove",
    "viewerLinkedAccountStart",
    "viewerLinkedAccountComplete",
    "viewerLinkedAccountRemove",
    "viewerSessionRemove",
    "viewerDelete",
    "viewerNotificationMarkRead",
    "viewerNotificationMarkAllRead",
    "viewerNotificationArchive",
    "viewerNotificationArchiveAll",
    "viewerNotificationDeleteArchived",
    "viewerNotificationPreferenceUpdate",
  ]),
  Subscription: new Set([
    "nodeUpdates",
    "connectionUpdates",
    "teamListUpdates",
    "viewerNotificationUpdates",
  ]),
  Viewer: new Set([
    "id",
    "userId",
    "username",
    "preferredLoginName",
    "loginNames",
    "state",
    "human",
    "machine",
    "details",
    "userAvatar",
    "actions",
    "security",
    "roleAssignments",
    "teamCreation",
    "personalTeam",
    "teams",
    "allTeams",
    "teamSuggestions",
    "products",
    "notifications",
    "notificationCounts",
    "notificationPreferences",
    "lagoCustomers",
    "lagoMetrics",
    "lagoPlans",
    "billingCapacity",
    "billingMargin",
    "billingServers",
    "billingUsage",
  ]),
  Team: new Set([
    "id",
    "orgId",
    "slug",
    "name",
    "displayName",
    "primaryDomain",
    "state",
    "status",
    "personal",
    "personalOwner",
    "initialOwner",
    "details",
    "icon",
    "iconUrl",
    "iconAccount",
    "iconAccounts",
    "requireMfa",
    "viewerAccess",
    "rolePermissions",
    "actions",
    "memberCount",
    "members",
    "legal",
    "budget",
    "plan",
    "billingAccount",
    "billingSpend",
    "billingUsage",
    "lagoCustomer",
    "lagoEntitlements",
    "lagoInvoice",
    "lagoInvoices",
    "lagoSubscriptions",
    "productEntitlements",
    "teamSubscriptions",
    "allAuditEntries",
    "tableViews",
    "deletion",
    "suspension",
    "offboarding",
    "dataExport",
    "notice",
    "supportRequests",
    "zitadelOrg",
  ]),
}

// Keep core Node implementors that are referenced via Node / node(id:) / subscriptions
const SEED_TYPES = new Set([
  "Query",
  "Mutation",
  "Subscription",
  "Node",
  "Viewer",
  "Team",
  "TeamMember",
  "TeamProvisioning",
  "TableView",
  "AuditEntry",
  "Notification",
])

const rawSdl = fs.readFileSync(inputPath, "utf8")
const doc = parse(rawSdl)

const KEEP_TEAM_INTERFACES = new Set(["Node", "UsageScope", "AuditScope"])

// 1. Filter fields on KEEP_FIELDS object types (and strip hosting-only interfaces from Team)
const filteredDefs = doc.definitions.map((def) => {
  if (def.kind === Kind.OBJECT_TYPE_DEFINITION && KEEP_FIELDS[def.name.value]) {
    const allowed = KEEP_FIELDS[def.name.value]
    const interfaces =
      def.name.value === "Team"
        ? (def.interfaces ?? []).filter((i) => KEEP_TEAM_INTERFACES.has(i.name.value))
        : def.interfaces
    return {
      ...def,
      interfaces,
      fields: (def.fields ?? []).filter((f) => allowed.has(f.name.value)),
    }
  }
  return def
})

// 2. Index definitions by name
const defByName = new Map()
const directives = []
let schemaDef = null
for (const def of filteredDefs) {
  if (def.kind === Kind.DIRECTIVE_DEFINITION) {
    directives.push(def)
  } else if (def.kind === Kind.SCHEMA_DEFINITION) {
    schemaDef = def
  } else if ("name" in def && def.name) {
    defByName.set(def.name.value, def)
  }
}

// 3. Collect all reachable named types via BFS from SEED_TYPES
const reachable = new Set()
const queue = [...SEED_TYPES].filter((n) => defByName.has(n))

function unwrapTypeName(typeNode) {
  let node = typeNode
  while (node.kind === Kind.NON_NULL_TYPE || node.kind === Kind.LIST_TYPE) {
    node = node.type
  }
  return node.name.value
}

function enqueue(name) {
  if (!name || reachable.has(name) || !defByName.has(name)) return
  reachable.add(name)
  queue.push(name)
}

for (const s of SEED_TYPES) {
  if (defByName.has(s)) reachable.add(s)
}

// Also enqueue types referenced by custom directives
for (const dirDef of directives) {
  for (const arg of dirDef.arguments ?? []) {
    enqueue(unwrapTypeName(arg.type))
  }
}

while (queue.length > 0) {
  const name = queue.shift()
  const def = defByName.get(name)
  if (!def) continue

  if (def.kind === Kind.OBJECT_TYPE_DEFINITION || def.kind === Kind.INTERFACE_TYPE_DEFINITION) {
    for (const iface of def.interfaces ?? []) enqueue(iface.name.value)
    for (const field of def.fields ?? []) {
      enqueue(unwrapTypeName(field.type))
      for (const arg of field.arguments ?? []) {
        enqueue(unwrapTypeName(arg.type))
      }
    }
  } else if (def.kind === Kind.INPUT_OBJECT_TYPE_DEFINITION) {
    for (const field of def.fields ?? []) {
      enqueue(unwrapTypeName(field.type))
    }
  } else if (def.kind === Kind.UNION_TYPE_DEFINITION) {
    for (const member of def.types ?? []) {
      enqueue(member.name.value)
    }
  }
}

// Also keep any object type that implements a reachable interface EXCEPT Node
// (Node implementors are intentionally limited to reachable types)
const reachableInterfaces = new Set(
  [...reachable].filter((n) => defByName.get(n)?.kind === Kind.INTERFACE_TYPE_DEFINITION && n !== "Node")
)
let changed = true
while (changed) {
  changed = false
  for (const [name, def] of defByName) {
    if (reachable.has(name)) continue
    if (
      def.kind === Kind.OBJECT_TYPE_DEFINITION &&
      (def.interfaces ?? []).some((i) => reachableInterfaces.has(i.name.value))
    ) {
      enqueue(name)
      changed = true
    }
  }
  while (queue.length > 0) {
    const name = queue.shift()
    const def = defByName.get(name)
    if (!def) continue
    if (def.kind === Kind.OBJECT_TYPE_DEFINITION || def.kind === Kind.INTERFACE_TYPE_DEFINITION) {
      for (const iface of def.interfaces ?? []) {
        enqueue(iface.name.value)
        if (iface.name.value !== "Node" && !reachableInterfaces.has(iface.name.value)) {
          reachableInterfaces.add(iface.name.value)
          changed = true
        }
      }
      for (const field of def.fields ?? []) {
        enqueue(unwrapTypeName(field.type))
        for (const arg of field.arguments ?? []) enqueue(unwrapTypeName(arg.type))
      }
    } else if (def.kind === Kind.INPUT_OBJECT_TYPE_DEFINITION) {
      for (const field of def.fields ?? []) enqueue(unwrapTypeName(field.type))
    } else if (def.kind === Kind.UNION_TYPE_DEFINITION) {
      for (const member of def.types ?? []) enqueue(member.name.value)
    }
  }
}

// 4. Rebuild AST with only reachable definitions, and prune unreachable union members
const finalDefs = []
if (schemaDef) finalDefs.push(schemaDef)
for (const d of directives) finalDefs.push(d)
for (const def of filteredDefs) {
  if (!("name" in def) || !def.name) continue
  if (!reachable.has(def.name.value)) continue
  if (def.kind === Kind.UNION_TYPE_DEFINITION) {
    const members = (def.types ?? []).filter((m) => reachable.has(m.name.value))
    if (members.length === 0) continue
    finalDefs.push({ ...def, types: members })
  } else {
    finalDefs.push(def)
  }
}

const prunedDoc = { kind: Kind.DOCUMENT, definitions: finalDefs }
// Validate by building a real GraphQLSchema!
const schema = buildASTSchema(prunedDoc, { assumeValidSDL: false })
const printed = print(prunedDoc)
fs.writeFileSync(outputPath, printed.endsWith("\n") ? printed : `${printed}\n`, "utf8")

console.log(
  `Wrote ${outputPath}: ${finalDefs.length} definitions (down from ${doc.definitions.length}), ` +
    `${Object.keys(schema.getTypeMap()).filter((t) => !t.startsWith("__")).length} named types.`
)
