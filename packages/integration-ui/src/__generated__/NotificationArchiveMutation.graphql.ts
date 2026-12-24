/**
 * @generated SignedSource<<c3054161c0e877287c7e256b02e00a83>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type NotificationArchiveMutation$variables = {
  ids: ReadonlyArray<string>;
};
export type NotificationArchiveMutation$data = {
  readonly viewerNotificationArchive: {
    readonly counts: {
      readonly id: string;
      readonly teams: ReadonlyArray<{
        readonly teamId: string;
        readonly unread: number;
      }>;
      readonly unread: number;
    };
  };
};
export type NotificationArchiveMutation = {
  response: NotificationArchiveMutation$data;
  variables: NotificationArchiveMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "unread",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "ids",
        "variableName": "ids"
      }
    ],
    "concreteType": "ViewerNotificationPayload",
    "kind": "LinkedField",
    "name": "viewerNotificationArchive",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "NotificationCounts",
        "kind": "LinkedField",
        "name": "counts",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          (v1/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "NotificationTeamCount",
            "kind": "LinkedField",
            "name": "teams",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "teamId",
                "storageKey": null
              },
              (v1/*:: as any*/)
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
    "name": "NotificationArchiveMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "NotificationArchiveMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "7b60b25871ab78c1d7205eec1743bb0c",
    "id": null,
    "metadata": {},
    "name": "NotificationArchiveMutation",
    "operationKind": "mutation",
    "text": "mutation NotificationArchiveMutation(\n  $ids: [ID!]!\n) {\n  viewerNotificationArchive(ids: $ids) {\n    counts {\n      id\n      unread\n      teams {\n        teamId\n        unread\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "27d92642472e099a2f9928ac5437754a";

export default node;
