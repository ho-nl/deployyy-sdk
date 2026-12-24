/**
 * @generated SignedSource<<6c64c8a6bba7dfabdb2b70fad9605c37>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamDeletionPhase = "BLOCKED" | "DELETING" | "GRACE_PERIOD" | "%future added value";
export type TeamSettingsQuery$variables = {
  slug: string;
};
export type TeamSettingsQuery$data = {
  readonly team: {
    readonly actions: {
      readonly acceptLegal: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
      readonly cancelDeletion: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
      readonly dataExport: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
      readonly requestDeletion: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
      readonly update: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
    };
    readonly deletion: {
      readonly graceDays: number;
      readonly hardDeleteAfter: string | null;
      readonly message: string | null;
      readonly phase: TeamDeletionPhase | null;
      readonly requestedAt: string | null;
      readonly requestedBy: string | null;
    };
    readonly displayName: string | null;
    readonly icon: string | null;
    readonly iconAccount: string | null;
    readonly iconAccounts: ReadonlyArray<{
      readonly avatarUrl: string;
      readonly login: string;
    }>;
    readonly iconUrl: string | null;
    readonly id: string;
    readonly legal: {
      readonly accepted: {
        readonly at: string;
        readonly by: string;
        readonly version: string;
      } | null;
      readonly current: string;
      readonly documents: ReadonlyArray<{
        readonly href: string;
        readonly slug: string;
        readonly title: string;
      }>;
      readonly required: boolean;
    } | null;
    readonly name: string | null;
    readonly orgId: string | null;
    readonly personal: boolean;
    readonly requireMfa: boolean | null;
    readonly slug: string;
  } | null;
};
export type TeamSettingsQuery = {
  response: TeamSettingsQuery$data;
  variables: TeamSettingsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "slug"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "slug",
    "variableName": "slug"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "orgId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slug",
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
  "name": "displayName",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "personal",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "iconUrl",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "iconAccount",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "icon",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "concreteType": "TeamIconAccount",
  "kind": "LinkedField",
  "name": "iconAccounts",
  "plural": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "login",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "avatarUrl",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "requireMfa",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "concreteType": "TeamLegalStanding",
  "kind": "LinkedField",
  "name": "legal",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "current",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "required",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "TeamLegalAcceptance",
      "kind": "LinkedField",
      "name": "accepted",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "version",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "at",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "by",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "TeamCreationDocument",
      "kind": "LinkedField",
      "name": "documents",
      "plural": true,
      "selections": [
        (v4/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "title",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "href",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "message",
  "storageKey": null
},
v15 = {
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
      "name": "graceDays",
      "storageKey": null
    },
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
      "name": "requestedBy",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "phase",
      "storageKey": null
    },
    (v14/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "hardDeleteAfter",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v16 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "allowed",
    "storageKey": null
  },
  (v14/*:: as any*/)
],
v17 = {
  "alias": null,
  "args": null,
  "concreteType": "TeamActions",
  "kind": "LinkedField",
  "name": "actions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "input",
          "value": {}
        }
      ],
      "concreteType": "TeamActionAbility",
      "kind": "LinkedField",
      "name": "update",
      "plural": false,
      "selections": (v16/*:: as any*/),
      "storageKey": "update(input:{})"
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "TeamActionAbility",
      "kind": "LinkedField",
      "name": "acceptLegal",
      "plural": false,
      "selections": (v16/*:: as any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "TeamActionAbility",
      "kind": "LinkedField",
      "name": "dataExport",
      "plural": false,
      "selections": (v16/*:: as any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "TeamActionAbility",
      "kind": "LinkedField",
      "name": "requestDeletion",
      "plural": false,
      "selections": (v16/*:: as any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "TeamActionAbility",
      "kind": "LinkedField",
      "name": "cancelDeletion",
      "plural": false,
      "selections": (v16/*:: as any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "TeamSettingsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": "Team",
        "kind": "LinkedField",
        "name": "team",
        "plural": false,
        "selections": [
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
          {
            "kind": "CatchField",
            "field": (v13/*:: as any*/),
            "to": "NULL"
          },
          (v15/*:: as any*/),
          (v17/*:: as any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamSettingsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": "Team",
        "kind": "LinkedField",
        "name": "team",
        "plural": false,
        "selections": [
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
          (v15/*:: as any*/),
          (v17/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "7b7da409c83e16f35ef71ca5262beebd",
    "id": null,
    "metadata": {},
    "name": "TeamSettingsQuery",
    "operationKind": "query",
    "text": "query TeamSettingsQuery(\n  $slug: String!\n) {\n  team(slug: $slug) {\n    id\n    orgId\n    slug\n    name\n    displayName\n    personal\n    iconUrl\n    iconAccount\n    icon\n    iconAccounts {\n      login\n      avatarUrl\n    }\n    requireMfa\n    legal {\n      current\n      required\n      accepted {\n        version\n        at\n        by\n      }\n      documents {\n        slug\n        title\n        href\n      }\n    }\n    deletion {\n      graceDays\n      requestedAt\n      requestedBy\n      phase\n      message\n      hardDeleteAfter\n    }\n    actions {\n      update(input: {}) {\n        allowed\n        message\n      }\n      acceptLegal {\n        allowed\n        message\n      }\n      dataExport {\n        allowed\n        message\n      }\n      requestDeletion {\n        allowed\n        message\n      }\n      cancelDeletion {\n        allowed\n        message\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "5536ab7387f8952b90dbd4dea66747f5";

export default node;
