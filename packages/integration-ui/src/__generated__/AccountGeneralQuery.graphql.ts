/**
 * @generated SignedSource<<06dc25b10160e12eae571c26077b2c02>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type AccountGeneralQuery$variables = Record<PropertyKey, never>;
export type AccountGeneralQuery$data = {
  readonly viewer: {
    readonly actions: {
      readonly delete: {
        readonly allowed: boolean;
        readonly message: string | null;
      } | null;
      readonly emailSet: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
      readonly emailVerificationResend: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
      readonly emailVerify: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
      readonly profileUpdate: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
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
    readonly personalTeam: {
      readonly displayName: string | null;
      readonly id: string;
      readonly slug: string;
    } | null;
    readonly userId: string | null;
    readonly username: string | null;
  } | null;
};
export type AccountGeneralQuery = {
  response: AccountGeneralQuery$data;
  variables: AccountGeneralQuery$variables;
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
  "name": "displayName",
  "storageKey": null
},
v2 = [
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
v3 = [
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
        "args": null,
        "kind": "ScalarField",
        "name": "userId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "username",
        "storageKey": null
      },
      {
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
              },
              (v1/*:: as any*/)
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
      {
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
            "name": "profileUpdate",
            "plural": false,
            "selections": (v2/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerActionAbility",
            "kind": "LinkedField",
            "name": "emailSet",
            "plural": false,
            "selections": (v2/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerActionAbility",
            "kind": "LinkedField",
            "name": "emailVerify",
            "plural": false,
            "selections": (v2/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerActionAbility",
            "kind": "LinkedField",
            "name": "emailVerificationResend",
            "plural": false,
            "selections": (v2/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerActionAbility",
            "kind": "LinkedField",
            "name": "delete",
            "plural": false,
            "selections": (v2/*:: as any*/),
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "Team",
        "kind": "LinkedField",
        "name": "personalTeam",
        "plural": false,
        "selections": [
          (v0/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "slug",
            "storageKey": null
          },
          (v1/*:: as any*/)
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "AccountGeneralQuery",
    "selections": (v3/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "AccountGeneralQuery",
    "selections": (v3/*:: as any*/)
  },
  "params": {
    "cacheID": "4aba933b733e4d41de7e90fa48ecf2fd",
    "id": null,
    "metadata": {},
    "name": "AccountGeneralQuery",
    "operationKind": "query",
    "text": "query AccountGeneralQuery {\n  viewer {\n    id\n    userId\n    username\n    human {\n      profile {\n        givenName\n        familyName\n        displayName\n      }\n      email {\n        email\n        isVerified\n      }\n    }\n    actions {\n      profileUpdate {\n        allowed\n        message\n      }\n      emailSet {\n        allowed\n        message\n      }\n      emailVerify {\n        allowed\n        message\n      }\n      emailVerificationResend {\n        allowed\n        message\n      }\n      delete {\n        allowed\n        message\n      }\n    }\n    personalTeam {\n      id\n      slug\n      displayName\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "55a4febfc3d1709c9dfb8b7841e76db4";

export default node;
