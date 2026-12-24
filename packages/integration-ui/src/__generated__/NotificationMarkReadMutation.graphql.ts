/**
 * @generated SignedSource<<6b656b944bf614b1d671d82062bf354d>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type NotificationMarkReadMutation$variables = {
  ids: ReadonlyArray<string>;
};
export type NotificationMarkReadMutation$data = {
  readonly viewerNotificationMarkRead: {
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
export type NotificationMarkReadMutation = {
  response: NotificationMarkReadMutation$data;
  variables: NotificationMarkReadMutation$variables;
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
    "name": "viewerNotificationMarkRead",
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
    "name": "NotificationMarkReadMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "NotificationMarkReadMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "2a1c7182885fd05f5c072b5dea98a6a8",
    "id": null,
    "metadata": {},
    "name": "NotificationMarkReadMutation",
    "operationKind": "mutation",
    "text": "mutation NotificationMarkReadMutation(\n  $ids: [ID!]!\n) {\n  viewerNotificationMarkRead(ids: $ids) {\n    counts {\n      id\n      unread\n      teams {\n        teamId\n        unread\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "41c05ea4e0a1a9a348edb891979aae94";

export default node;
