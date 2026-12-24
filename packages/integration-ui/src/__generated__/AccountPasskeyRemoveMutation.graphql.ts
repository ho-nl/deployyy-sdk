/**
 * @generated SignedSource<<fab9ffe1cc46e5d3396159991863279f>>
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
export type AccountPasskeyRemoveMutation$variables = {
  input: ViewerCredentialRemoveInput;
};
export type AccountPasskeyRemoveMutation$data = {
  readonly viewerPasskeyRemove: {
    readonly viewer: {
      readonly id: string;
      readonly security: {
        readonly passkeys: {
          readonly edges: ReadonlyArray<{
            readonly node: {
              readonly id: string;
              readonly name: string;
            };
          }>;
        } | null;
      };
    } | null;
  };
};
export type AccountPasskeyRemoveMutation = {
  response: AccountPasskeyRemoveMutation$data;
  variables: AccountPasskeyRemoveMutation$variables;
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
    "name": "viewerPasskeyRemove",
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
    "name": "AccountPasskeyRemoveMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountPasskeyRemoveMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "4a51304657e809786d63a5a899bb2b54",
    "id": null,
    "metadata": {},
    "name": "AccountPasskeyRemoveMutation",
    "operationKind": "mutation",
    "text": "mutation AccountPasskeyRemoveMutation(\n  $input: ViewerCredentialRemoveInput!\n) {\n  viewerPasskeyRemove(input: $input) {\n    viewer {\n      id\n      security {\n        passkeys(first: 25) {\n          edges {\n            node {\n              id\n              name\n            }\n          }\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "7be3320880d8f0a098604750564513bc";

export default node;
