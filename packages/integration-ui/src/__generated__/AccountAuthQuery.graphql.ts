/**
 * @generated SignedSource<<e1ac86e2fa4ca145a51df66724e2ba41>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type AccountAuthQuery$variables = Record<PropertyKey, never>;
export type AccountAuthQuery$data = {
  readonly viewer: {
    readonly actions: {
      readonly linkedAccountAdd: {
        readonly allowed: boolean;
        readonly message: string | null;
      } | null;
      readonly otpEmailAdd: {
        readonly allowed: boolean;
        readonly message: string | null;
      } | null;
      readonly otpEmailRemove: {
        readonly allowed: boolean;
        readonly message: string | null;
      } | null;
      readonly passkeyCreate: {
        readonly allowed: boolean;
        readonly message: string | null;
      } | null;
      readonly passwordSet: {
        readonly allowed: boolean;
        readonly message: string | null;
      } | null;
      readonly totpCreate: {
        readonly allowed: boolean;
        readonly message: string | null;
      } | null;
      readonly totpRemove: {
        readonly allowed: boolean;
        readonly message: string | null;
      } | null;
    };
    readonly human: {
      readonly email: {
        readonly email: string | null;
        readonly isVerified: boolean | null;
      } | null;
    } | null;
    readonly id: string;
    readonly security: {
      readonly identityProviders: ReadonlyArray<{
        readonly name: string;
        readonly providerId: string;
      }> | null;
      readonly linkedAccounts: {
        readonly edges: ReadonlyArray<{
          readonly node: {
            readonly actions: {
              readonly remove: {
                readonly allowed: boolean;
                readonly message: string | null;
              } | null;
            };
            readonly id: string;
            readonly linkedUserId: string;
            readonly provider: {
              readonly name: string;
              readonly providerId: string;
            } | null;
            readonly userName: string | null;
          };
        }>;
      } | null;
      readonly mfaRequired: boolean | null;
      readonly otpEmailEnabled: boolean | null;
      readonly passkeyRpId: string | null;
      readonly passkeys: {
        readonly edges: ReadonlyArray<{
          readonly node: {
            readonly actions: {
              readonly remove: {
                readonly allowed: boolean;
                readonly message: string | null;
              } | null;
            };
            readonly id: string;
            readonly name: string;
          };
        }>;
      } | null;
      readonly passkeysUsable: boolean | null;
      readonly passwordSet: boolean | null;
      readonly sessions: {
        readonly edges: ReadonlyArray<{
          readonly node: {
            readonly actions: {
              readonly remove: {
                readonly allowed: boolean;
                readonly message: string | null;
              } | null;
            };
            readonly changedAt: string | null;
            readonly createdAt: string | null;
            readonly expiresAt: string | null;
            readonly id: string;
          };
        }>;
      } | null;
      readonly totpEnabled: boolean | null;
    };
    readonly username: string | null;
  } | null;
};
export type AccountAuthQuery = {
  response: AccountAuthQuery$data;
  variables: AccountAuthQuery$variables;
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
  "name": "name",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "providerId",
    "storageKey": null
  },
  (v1/*:: as any*/)
],
v3 = [
  {
    "kind": "Literal",
    "name": "first",
    "value": 25
  }
],
v4 = [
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
v5 = {
  "alias": null,
  "args": null,
  "concreteType": "ViewerCredentialActions",
  "kind": "LinkedField",
  "name": "actions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ViewerActionAbility",
      "kind": "LinkedField",
      "name": "remove",
      "plural": false,
      "selections": (v4/*:: as any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
},
v6 = [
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
        "concreteType": "ViewerSecurity",
        "kind": "LinkedField",
        "name": "security",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "passkeyRpId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "passkeysUsable",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "mfaRequired",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "passwordSet",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "totpEnabled",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "otpEmailEnabled",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerIdentityProvider",
            "kind": "LinkedField",
            "name": "identityProviders",
            "plural": true,
            "selections": (v2/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v3/*:: as any*/),
            "concreteType": "ViewerPasskeyConnection",
            "kind": "LinkedField",
            "name": "passkeys",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ViewerPasskeyEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ViewerPasskey",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v0/*:: as any*/),
                      (v1/*:: as any*/),
                      (v5/*:: as any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "passkeys(first:25)"
          },
          {
            "alias": null,
            "args": (v3/*:: as any*/),
            "concreteType": "ViewerLinkedAccountConnection",
            "kind": "LinkedField",
            "name": "linkedAccounts",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ViewerLinkedAccountEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ViewerLinkedAccount",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v0/*:: as any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "linkedUserId",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "userName",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ViewerIdentityProvider",
                        "kind": "LinkedField",
                        "name": "provider",
                        "plural": false,
                        "selections": (v2/*:: as any*/),
                        "storageKey": null
                      },
                      (v5/*:: as any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "linkedAccounts(first:25)"
          },
          {
            "alias": null,
            "args": (v3/*:: as any*/),
            "concreteType": "ViewerSessionConnection",
            "kind": "LinkedField",
            "name": "sessions",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ViewerSessionEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ViewerSession",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v0/*:: as any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "createdAt",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "changedAt",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "expiresAt",
                        "storageKey": null
                      },
                      (v5/*:: as any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "sessions(first:25)"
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
            "name": "passwordSet",
            "plural": false,
            "selections": (v4/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerActionAbility",
            "kind": "LinkedField",
            "name": "passkeyCreate",
            "plural": false,
            "selections": (v4/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerActionAbility",
            "kind": "LinkedField",
            "name": "totpCreate",
            "plural": false,
            "selections": (v4/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerActionAbility",
            "kind": "LinkedField",
            "name": "totpRemove",
            "plural": false,
            "selections": (v4/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerActionAbility",
            "kind": "LinkedField",
            "name": "otpEmailAdd",
            "plural": false,
            "selections": (v4/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerActionAbility",
            "kind": "LinkedField",
            "name": "otpEmailRemove",
            "plural": false,
            "selections": (v4/*:: as any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ViewerActionAbility",
            "kind": "LinkedField",
            "name": "linkedAccountAdd",
            "plural": false,
            "selections": (v4/*:: as any*/),
            "storageKey": null
          }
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
    "name": "AccountAuthQuery",
    "selections": (v6/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "AccountAuthQuery",
    "selections": (v6/*:: as any*/)
  },
  "params": {
    "cacheID": "f52b12b363170cfb768f5acf7e7de0e2",
    "id": null,
    "metadata": {},
    "name": "AccountAuthQuery",
    "operationKind": "query",
    "text": "query AccountAuthQuery {\n  viewer {\n    id\n    username\n    human {\n      email {\n        email\n        isVerified\n      }\n    }\n    security {\n      passkeyRpId\n      passkeysUsable\n      mfaRequired\n      passwordSet\n      totpEnabled\n      otpEmailEnabled\n      identityProviders {\n        providerId\n        name\n      }\n      passkeys(first: 25) {\n        edges {\n          node {\n            id\n            name\n            actions {\n              remove {\n                allowed\n                message\n              }\n            }\n          }\n        }\n      }\n      linkedAccounts(first: 25) {\n        edges {\n          node {\n            id\n            linkedUserId\n            userName\n            provider {\n              providerId\n              name\n            }\n            actions {\n              remove {\n                allowed\n                message\n              }\n            }\n          }\n        }\n      }\n      sessions(first: 25) {\n        edges {\n          node {\n            id\n            createdAt\n            changedAt\n            expiresAt\n            actions {\n              remove {\n                allowed\n                message\n              }\n            }\n          }\n        }\n      }\n    }\n    actions {\n      passwordSet {\n        allowed\n        message\n      }\n      passkeyCreate {\n        allowed\n        message\n      }\n      totpCreate {\n        allowed\n        message\n      }\n      totpRemove {\n        allowed\n        message\n      }\n      otpEmailAdd {\n        allowed\n        message\n      }\n      otpEmailRemove {\n        allowed\n        message\n      }\n      linkedAccountAdd {\n        allowed\n        message\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e43b7bbfaa347814a578e4f41880d1b8";

export default node;
