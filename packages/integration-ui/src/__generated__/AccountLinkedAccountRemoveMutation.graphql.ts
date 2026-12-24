/**
 * @generated SignedSource<<cab0d8655743c74dbcb4168d88e93adc>>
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
export type AccountLinkedAccountRemoveMutation$variables = {
  input: ViewerCredentialRemoveInput;
};
export type AccountLinkedAccountRemoveMutation$data = {
  readonly viewerLinkedAccountRemove: {
    readonly viewer: {
      readonly id: string;
      readonly security: {
        readonly linkedAccounts: {
          readonly edges: ReadonlyArray<{
            readonly node: {
              readonly id: string;
              readonly userName: string | null;
            };
          }>;
        } | null;
      };
    } | null;
  };
};
export type AccountLinkedAccountRemoveMutation = {
  response: AccountLinkedAccountRemoveMutation$data;
  variables: AccountLinkedAccountRemoveMutation$variables;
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
    "name": "viewerLinkedAccountRemove",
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
                          (v1/*:: as any*/),
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "userName",
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "linkedAccounts(first:25)"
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
    "name": "AccountLinkedAccountRemoveMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountLinkedAccountRemoveMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "2a968786266090ce0fbfae29fb898a78",
    "id": null,
    "metadata": {},
    "name": "AccountLinkedAccountRemoveMutation",
    "operationKind": "mutation",
    "text": "mutation AccountLinkedAccountRemoveMutation(\n  $input: ViewerCredentialRemoveInput!\n) {\n  viewerLinkedAccountRemove(input: $input) {\n    viewer {\n      id\n      security {\n        linkedAccounts(first: 25) {\n          edges {\n            node {\n              id\n              userName\n            }\n          }\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "d96b85b16725369ab013ac7a23466932";

export default node;
