/**
 * @generated SignedSource<<77ca41157487422931e38421767dcc06>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type NotificationMarkAllReadMutation$variables = {
  teams?: ReadonlyArray<string> | null;
};
export type NotificationMarkAllReadMutation$data = {
  readonly viewerNotificationMarkAllRead: {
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
export type NotificationMarkAllReadMutation = {
  response: NotificationMarkAllReadMutation$data;
  variables: NotificationMarkAllReadMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "teams"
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
        "name": "teams",
        "variableName": "teams"
      }
    ],
    "concreteType": "ViewerNotificationPayload",
    "kind": "LinkedField",
    "name": "viewerNotificationMarkAllRead",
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
    "name": "NotificationMarkAllReadMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "NotificationMarkAllReadMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "aafbdf8ca7fb2a0414e95cb65c6a04a4",
    "id": null,
    "metadata": {},
    "name": "NotificationMarkAllReadMutation",
    "operationKind": "mutation",
    "text": "mutation NotificationMarkAllReadMutation(\n  $teams: [ID!]\n) {\n  viewerNotificationMarkAllRead(teams: $teams) {\n    counts {\n      id\n      unread\n      teams {\n        teamId\n        unread\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "48f54157bbe4c8e081626d8522b4c881";

export default node;
