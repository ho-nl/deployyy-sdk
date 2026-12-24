/**
 * @generated SignedSource<<59f8a4dbbee55a2b904b624f79f01f9a>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ShellNotificationUpdatesSubscription$variables = Record<PropertyKey, never>;
export type ShellNotificationUpdatesSubscription$data = {
  readonly viewerNotificationUpdates: {
    readonly id: string;
    readonly teams: ReadonlyArray<{
      readonly teamId: string;
      readonly unread: number;
    }>;
    readonly unread: number;
  };
};
export type ShellNotificationUpdatesSubscription = {
  response: ShellNotificationUpdatesSubscription$data;
  variables: ShellNotificationUpdatesSubscription$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "unread",
  "storageKey": null
},
v1 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "NotificationCounts",
    "kind": "LinkedField",
    "name": "viewerNotificationUpdates",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
      (v0/*:: as any*/),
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
          (v0/*:: as any*/)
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
    "name": "ShellNotificationUpdatesSubscription",
    "selections": (v1/*:: as any*/),
    "type": "Subscription",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ShellNotificationUpdatesSubscription",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "7144f4fc8b6b3d014e61dcca60ee4b57",
    "id": null,
    "metadata": {},
    "name": "ShellNotificationUpdatesSubscription",
    "operationKind": "subscription",
    "text": "subscription ShellNotificationUpdatesSubscription {\n  viewerNotificationUpdates {\n    id\n    unread\n    teams {\n      teamId\n      unread\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "bb8b1c512ce44f8f32633389790c3305";

export default node;
