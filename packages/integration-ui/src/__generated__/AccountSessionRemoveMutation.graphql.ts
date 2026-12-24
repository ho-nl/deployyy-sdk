/**
 * @generated SignedSource<<4e19848b4483551e39b0464284a593ed>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerCredentialRemoveInput = {
  clientMutationId?: string | null;
  id: string;
};
export type AccountSessionRemoveMutation$variables = {
  input: ViewerCredentialRemoveInput;
};
export type AccountSessionRemoveMutation$data = {
  readonly viewerSessionRemove: {
    readonly viewer: {
      readonly id: string;
      readonly security: {
        readonly sessions: {
          readonly edges: ReadonlyArray<{
            readonly node: {
              readonly expiresAt: string | null;
              readonly id: string;
            };
          }>;
        } | null;
      };
    } | null;
  };
};
export type AccountSessionRemoveMutation = {
  response: AccountSessionRemoveMutation$data;
  variables: AccountSessionRemoveMutation$variables;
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
    "name": "viewerSessionRemove",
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
                          (v1/*:: as any*/),
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "expiresAt",
                            "storageKey": null
                          }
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
    "name": "AccountSessionRemoveMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountSessionRemoveMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "fb80913b2e1f2515811642020b12890d",
    "id": null,
    "metadata": {},
    "name": "AccountSessionRemoveMutation",
    "operationKind": "mutation",
    "text": "mutation AccountSessionRemoveMutation(\n  $input: ViewerCredentialRemoveInput!\n) {\n  viewerSessionRemove(input: $input) {\n    viewer {\n      id\n      security {\n        sessions(first: 25) {\n          edges {\n            node {\n              id\n              expiresAt\n            }\n          }\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "d0d8820de8a28c7dfd02ce1a51ac4ed6";

export default node;
