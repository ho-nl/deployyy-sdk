/**
 * @generated SignedSource<<52a03a8c158633cf529be76484bc78b6>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerPasswordSetInput = {
  clientMutationId?: string | null;
  currentPassword?: string | null;
  newPassword: string;
};
export type AccountPasswordSetMutation$variables = {
  input: ViewerPasswordSetInput;
};
export type AccountPasswordSetMutation$data = {
  readonly viewerPasswordSet: {
    readonly viewer: {
      readonly id: string;
      readonly security: {
        readonly passwordSet: boolean | null;
      };
    } | null;
  };
};
export type AccountPasswordSetMutation = {
  response: AccountPasswordSetMutation$data;
  variables: AccountPasswordSetMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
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
    "name": "viewerPasswordSet",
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
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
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
                "name": "passwordSet",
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AccountPasswordSetMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountPasswordSetMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "456e5eb1f1a509eb818c5ac2c6489c87",
    "id": null,
    "metadata": {},
    "name": "AccountPasswordSetMutation",
    "operationKind": "mutation",
    "text": "mutation AccountPasswordSetMutation(\n  $input: ViewerPasswordSetInput!\n) {\n  viewerPasswordSet(input: $input) {\n    viewer {\n      id\n      security {\n        passwordSet\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "dcb5847c19728b8bbcb976673bef0272";

export default node;
