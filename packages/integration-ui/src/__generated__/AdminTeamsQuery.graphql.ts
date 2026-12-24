/**
 * @generated SignedSource<<0e6d89bc933f3884f5a13fdfda64d9f2>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamDeletionPhase = "BLOCKED" | "DELETING" | "GRACE_PERIOD" | "%future added value";
export type TeamSuspensionReason = "MANUAL" | "UNPAID" | "%future added value";
export type AdminTeamsQuery$variables = Record<PropertyKey, never>;
export type AdminTeamsQuery$data = {
  readonly viewer: {
    readonly allTeams: {
      readonly nodes: ReadonlyArray<{
        readonly actions: {
          readonly resume: {
            readonly allowed: boolean;
            readonly message: string | null;
          };
          readonly suspend: {
            readonly allowed: boolean;
            readonly message: string | null;
          };
        };
        readonly deletion: {
          readonly phase: TeamDeletionPhase | null;
          readonly requestedAt: string | null;
        };
        readonly displayName: string | null;
        readonly icon: string | null;
        readonly iconUrl: string | null;
        readonly id: string;
        readonly memberCount: number;
        readonly name: string | null;
        readonly orgId: string | null;
        readonly personal: boolean;
        readonly personalOwner: {
          readonly name: string | null;
        } | null;
        readonly requireMfa: boolean | null;
        readonly slug: string;
        readonly status: {
          readonly members: number | null;
          readonly registeredAt: string | null;
          readonly slug: string | null;
        } | null;
        readonly suspension: {
          readonly reason: TeamSuspensionReason;
        } | null;
      }>;
    } | null;
    readonly id: string;
  } | null;
};
export type AdminTeamsQuery = {
  response: AdminTeamsQuery$data;
  variables: AdminTeamsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = [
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "orgId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slug",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "displayName",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "personal",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "concreteType": "TeamStatus",
  "kind": "LinkedField",
  "name": "status",
  "plural": false,
  "selections": [
    (v3/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "members",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "registeredAt",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "memberCount",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "requireMfa",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "iconUrl",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "icon",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceActor",
  "kind": "LinkedField",
  "name": "personalOwner",
  "plural": false,
  "selections": [
    (v5/*:: as any*/)
  ],
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "concreteType": "TeamDeletion",
  "kind": "LinkedField",
  "name": "deletion",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "requestedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "phase",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "concreteType": "TeamSuspension",
  "kind": "LinkedField",
  "name": "suspension",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "reason",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v15 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "allowed",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "message",
    "storageKey": null
  }
],
v16 = {
  "alias": null,
  "args": null,
  "concreteType": "TeamActions",
  "kind": "LinkedField",
  "name": "actions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "TeamActionAbility",
      "kind": "LinkedField",
      "name": "suspend",
      "plural": false,
      "selections": (v15/*:: as any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "TeamActionAbility",
      "kind": "LinkedField",
      "name": "resume",
      "plural": false,
      "selections": (v15/*:: as any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminTeamsQuery",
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
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v1/*:: as any*/),
              "concreteType": "TeamConnection",
              "kind": "LinkedField",
              "name": "allTeams",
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
                    (v2/*:: as any*/),
                    (v3/*:: as any*/),
                    (v4/*:: as any*/),
                    (v5/*:: as any*/),
                    (v6/*:: as any*/),
                    (v7/*:: as any*/),
                    (v8/*:: as any*/),
                    (v9/*:: as any*/),
                    (v10/*:: as any*/),
                    (v11/*:: as any*/),
                    {
                      "kind": "CatchField",
                      "field": (v12/*:: as any*/),
                      "to": "NULL"
                    },
                    (v13/*:: as any*/),
                    (v14/*:: as any*/),
                    (v16/*:: as any*/)
                  ],
                  "storageKey": null
                }
              ],
              "storageKey": "allTeams(asc:true,sortingColumn:\"DISPLAY_NAME\")"
            },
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
    "name": "AdminTeamsQuery",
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
          {
            "alias": null,
            "args": (v1/*:: as any*/),
            "concreteType": "TeamConnection",
            "kind": "LinkedField",
            "name": "allTeams",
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
                  (v2/*:: as any*/),
                  (v3/*:: as any*/),
                  (v4/*:: as any*/),
                  (v5/*:: as any*/),
                  (v6/*:: as any*/),
                  (v7/*:: as any*/),
                  (v8/*:: as any*/),
                  (v9/*:: as any*/),
                  (v10/*:: as any*/),
                  (v11/*:: as any*/),
                  (v12/*:: as any*/),
                  (v13/*:: as any*/),
                  (v14/*:: as any*/),
                  (v16/*:: as any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "allTeams(asc:true,sortingColumn:\"DISPLAY_NAME\")"
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "f289337452ddbb39150617dc0037a602",
    "id": null,
    "metadata": {},
    "name": "AdminTeamsQuery",
    "operationKind": "query",
    "text": "query AdminTeamsQuery {\n  viewer {\n    id\n    allTeams(asc: true, sortingColumn: DISPLAY_NAME) {\n      nodes {\n        id\n        orgId\n        slug\n        displayName\n        name\n        personal\n        status {\n          slug\n          members\n          registeredAt\n        }\n        memberCount\n        requireMfa\n        iconUrl\n        icon\n        personalOwner {\n          name\n        }\n        deletion {\n          requestedAt\n          phase\n        }\n        suspension {\n          reason\n        }\n        actions {\n          suspend {\n            allowed\n            message\n          }\n          resume {\n            allowed\n            message\n          }\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "fde32b3fc35a738208fd5973016b2eac";

export default node;
