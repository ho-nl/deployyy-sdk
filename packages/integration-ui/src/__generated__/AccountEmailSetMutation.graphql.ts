/**
 * @generated SignedSource<<f1de449a89cdb0e4200898a45f81e9ad>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerEmailSetInput = {
  clientMutationId?: string | null;
  email: string;
};
export type AccountEmailSetMutation$variables = {
  input: ViewerEmailSetInput;
};
export type AccountEmailSetMutation$data = {
  readonly viewerEmailSet: {
    readonly viewer: {
      readonly human: {
        readonly email: {
          readonly email: string | null;
          readonly isVerified: boolean | null;
        } | null;
      } | null;
      readonly id: string;
    } | null;
  };
};
export type AccountEmailSetMutation = {
  response: AccountEmailSetMutation$data;
  variables: AccountEmailSetMutation$variables;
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
    "concreteType": "ViewerUpdatePayload",
    "kind": "LinkedField",
    "name": "viewerEmailSet",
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
    "name": "AccountEmailSetMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountEmailSetMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "4eb52b047e4c8fcd4b65ac72bbdb298f",
    "id": null,
    "metadata": {},
    "name": "AccountEmailSetMutation",
    "operationKind": "mutation",
    "text": "mutation AccountEmailSetMutation(\n  $input: ViewerEmailSetInput!\n) {\n  viewerEmailSet(input: $input) {\n    viewer {\n      id\n      human {\n        email {\n          email\n          isVerified\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8f3de26a91bf30db4fc55b87f7c9075c";

export default node;
