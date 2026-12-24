/**
 * @generated SignedSource<<454fbb7d20deb075be1606c357c2d4a6>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type PlatformProductVisibility = "INTERNAL" | "PUBLIC" | "%future added value";
export type ShellViewerQuery$variables = Record<PropertyKey, never>;
export type ShellViewerQuery$data = {
  readonly viewer: {
    readonly actions: {
      readonly pricingManage: {
        readonly allowed: boolean;
      } | null;
    };
    readonly human: {
      readonly email: {
        readonly email: string | null;
        readonly isVerified: boolean | null;
      } | null;
      readonly profile: {
        readonly displayName: string | null;
        readonly familyName: string | null;
        readonly givenName: string | null;
      } | null;
    } | null;
    readonly id: string;
    readonly machine: {
      readonly name: string | null;
    } | null;
    readonly notificationCounts: {
      readonly id: string;
      readonly teams: ReadonlyArray<{
        readonly teamId: string;
        readonly unread: number;
      }>;
      readonly unread: number;
    } | null;
    readonly preferredLoginName: string | null;
    readonly products: ReadonlyArray<{
      readonly icon: string | null;
      readonly name: string;
      readonly origin: string;
      readonly slug: string;
      readonly visibility: PlatformProductVisibility;
    }>;
    readonly roleAssignments: {
      readonly nodes: ReadonlyArray<{
        readonly roles: ReadonlyArray<{
          readonly key: string | null;
        } | null> | null;
      }>;
    } | null;
    readonly teamCreation: {
      readonly allowed: boolean;
      readonly message: string | null;
    } | null;
    readonly teams: {
      readonly nodes: ReadonlyArray<{
        readonly displayName: string | null;
        readonly icon: string | null;
        readonly iconUrl: string | null;
        readonly id: string;
        readonly orgId: string | null;
        readonly personal: boolean;
        readonly slug: string;
      }>;
    } | null;
    readonly userAvatar: string | null;
    readonly userId: string | null;
    readonly username: string | null;
  } | null;
};
export type ShellViewerQuery = {
  response: ShellViewerQuery$data;
  variables: ShellViewerQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "userId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "username",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "preferredLoginName",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "userAvatar",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "displayName",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "concreteType": "ZitadelUserV2HumanUser",
  "kind": "LinkedField",
  "name": "human",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ZitadelUserV2HumanProfile",
      "kind": "LinkedField",
      "name": "profile",
      "plural": false,
      "selections": [
        (v5/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "givenName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "familyName",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ZitadelUserV2HumanEmail",
      "kind": "LinkedField",
      "name": "email",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "email",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "isVerified",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "concreteType": "ZitadelUserV2MachineUser",
  "kind": "LinkedField",
  "name": "machine",
  "plural": false,
  "selections": [
    (v7/*:: as any*/)
  ],
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "allowed",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "concreteType": "ViewerActions",
  "kind": "LinkedField",
  "name": "actions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ViewerActionAbility",
      "kind": "LinkedField",
      "name": "pricingManage",
      "plural": false,
      "selections": [
        (v9/*:: as any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "concreteType": "RoleAssignmentConnection",
  "kind": "LinkedField",
  "name": "roleAssignments",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "RoleAssignment",
      "kind": "LinkedField",
      "name": "nodes",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "RoleAssignmentRole",
          "kind": "LinkedField",
          "name": "roles",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "key",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slug",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "icon",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "concreteType": "PlatformProduct",
  "kind": "LinkedField",
  "name": "products",
  "plural": true,
  "selections": [
    (v12/*:: as any*/),
    (v7/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "origin",
      "storageKey": null
    },
    (v13/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "visibility",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "concreteType": "TeamCreation",
  "kind": "LinkedField",
  "name": "teamCreation",
  "plural": false,
  "selections": [
    (v9/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "message",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "unread",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "concreteType": "NotificationCounts",
  "kind": "LinkedField",
  "name": "notificationCounts",
  "plural": false,
  "selections": [
    (v0/*:: as any*/),
    (v16/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "NotificationTeamCount",
      "kind": "LinkedField",
      "name": "teams",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "teamId",
          "storageKey": null
        },
        (v16/*:: as any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": [
    {
      "kind": "Literal",
      "name": "asc",
      "value": true
    },
    {
      "kind": "Literal",
      "name": "sortingColumn",
      "value": "DISPLAY_NAME"
    }
  ],
  "concreteType": "TeamConnection",
  "kind": "LinkedField",
  "name": "teams",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "Team",
      "kind": "LinkedField",
      "name": "nodes",
      "plural": true,
      "selections": [
        (v0/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "orgId",
          "storageKey": null
        },
        (v12/*:: as any*/),
        (v5/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "personal",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "iconUrl",
          "storageKey": null
        },
        (v13/*:: as any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": "teams(asc:true,sortingColumn:\"DISPLAY_NAME\")"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ShellViewerQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Viewer",
        "kind": "LinkedField",
        "name": "viewer",
        "plural": false,
        "selections": [
          (v0/*:: as any*/),
          (v1/*:: as any*/),
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v4/*:: as any*/),
          (v6/*:: as any*/),
          (v8/*:: as any*/),
          (v10/*:: as any*/),
          (v11/*:: as any*/),
          (v14/*:: as any*/),
          {
            "kind": "CatchField",
            "field": (v15/*:: as any*/),
            "to": "NULL"
          },
          {
            "kind": "CatchField",
            "field": (v17/*:: as any*/),
            "to": "NULL"
          },
          {
            "kind": "CatchField",
            "field": (v18/*:: as any*/),
            "to": "NULL"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ShellViewerQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Viewer",
        "kind": "LinkedField",
        "name": "viewer",
        "plural": false,
        "selections": [
          (v0/*:: as any*/),
          (v1/*:: as any*/),
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v4/*:: as any*/),
          (v6/*:: as any*/),
          (v8/*:: as any*/),
          (v10/*:: as any*/),
          (v11/*:: as any*/),
          (v14/*:: as any*/),
          (v15/*:: as any*/),
          (v17/*:: as any*/),
          (v18/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "320513a1fb856155a78771bcee1aa029",
    "id": null,
    "metadata": {},
    "name": "ShellViewerQuery",
    "operationKind": "query",
    "text": "query ShellViewerQuery {\n  viewer {\n    id\n    userId\n    username\n    preferredLoginName\n    userAvatar\n    human {\n      profile {\n        displayName\n        givenName\n        familyName\n      }\n      email {\n        email\n        isVerified\n      }\n    }\n    machine {\n      name\n    }\n    actions {\n      pricingManage {\n        allowed\n      }\n    }\n    roleAssignments {\n      nodes {\n        roles {\n          key\n        }\n      }\n    }\n    products {\n      slug\n      name\n      origin\n      icon\n      visibility\n    }\n    teamCreation {\n      allowed\n      message\n    }\n    notificationCounts {\n      id\n      unread\n      teams {\n        teamId\n        unread\n      }\n    }\n    teams(asc: true, sortingColumn: DISPLAY_NAME) {\n      nodes {\n        id\n        orgId\n        slug\n        displayName\n        personal\n        iconUrl\n        icon\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "5bf2759ac56d3d4923d71290dc87c6be";

export default node;
