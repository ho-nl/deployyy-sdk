/**
 * @generated SignedSource<<93a3dd7c414a5eacc4855ec1ec8d649d>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerPasskeyVerifyInput = {
  clientMutationId?: string | null;
  credential: unknown;
  name: string;
  passkeyId: string;
};
export type AccountPasskeyVerifyMutation$variables = {
  input: ViewerPasskeyVerifyInput;
};
export type AccountPasskeyVerifyMutation$data = {
  readonly viewerPasskeyVerify: {
    readonly viewer: {
      readonly id: string;
      readonly security: {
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
      };
    } | null;
  };
};
export type AccountPasskeyVerifyMutation = {
  response: AccountPasskeyVerifyMutation$data;
  variables: AccountPasskeyVerifyMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "ViewerSecurityPayload",
    "kind": "LinkedField",
    "name": "viewerPasskeyVerify",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Viewer",
        "kind": "LinkedField",
        "name": "viewer",
        "plural": false,
        "selections": [
          (v1/*:: as any*/),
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
                "args": [
                  {
                    "kind": "Literal",
                    "name": "first",
                    "value": 25
                  }
                ],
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
                          (v1/*:: as any*/),
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "name",
                            "storageKey": null
                          },
                          {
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
                                "selections": [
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
                  }
                ],
                "storageKey": "passkeys(first:25)"
              }
            ],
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
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AccountPasskeyVerifyMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountPasskeyVerifyMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "836a50a2b915d5da2fa3015de124814f",
    "id": null,
    "metadata": {},
    "name": "AccountPasskeyVerifyMutation",
    "operationKind": "mutation",
    "text": "mutation AccountPasskeyVerifyMutation(\n  $input: ViewerPasskeyVerifyInput!\n) {\n  viewerPasskeyVerify(input: $input) {\n    viewer {\n      id\n      security {\n        passkeys(first: 25) {\n          edges {\n            node {\n              id\n              name\n              actions {\n                remove {\n                  allowed\n                  message\n                }\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "5432e62e820de44c5a88c24a069c548c";

export default node;
