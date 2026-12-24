/**
 * @generated SignedSource<<3292a6f2a9b8d8e812a63448c9fcb02a>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type AccountNotificationsQuery$variables = Record<PropertyKey, never>;
export type AccountNotificationsQuery$data = {
  readonly viewer: {
    readonly id: string;
    readonly notificationPreferences: ReadonlyArray<{
      readonly email: boolean;
      readonly id: string;
      readonly inbox: boolean;
      readonly kind: string;
      readonly label: string;
    }> | null;
  } | null;
};
export type AccountNotificationsQuery = {
  response: AccountNotificationsQuery$data;
  variables: AccountNotificationsQuery$variables;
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
  "concreteType": "NotificationPreference",
  "kind": "LinkedField",
  "name": "notificationPreferences",
  "plural": true,
  "selections": [
    (v0/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "kind",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "label",
      "storageKey": null
    },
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
      "name": "inbox",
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
    "name": "AccountNotificationsQuery",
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
            "field": (v1/*:: as any*/),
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
    "name": "AccountNotificationsQuery",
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
          (v1/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "05ffc62c151f447ee0756e4123eaf7e3",
    "id": null,
    "metadata": {},
    "name": "AccountNotificationsQuery",
    "operationKind": "query",
    "text": "query AccountNotificationsQuery {\n  viewer {\n    id\n    notificationPreferences {\n      id\n      kind\n      label\n      email\n      inbox\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "a47cf76929518b2be2e9fa46d967f5f2";

export default node;
