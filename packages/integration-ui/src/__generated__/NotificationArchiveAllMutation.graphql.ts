/**
 * @generated SignedSource<<b1304a97e5f775e0e278026b1a114129>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type NotificationArchiveAllMutation$variables = {
  teams?: ReadonlyArray<string> | null;
};
export type NotificationArchiveAllMutation$data = {
  readonly viewerNotificationArchiveAll: {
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
export type NotificationArchiveAllMutation = {
  response: NotificationArchiveAllMutation$data;
  variables: NotificationArchiveAllMutation$variables;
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
    "name": "viewerNotificationArchiveAll",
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
    "name": "NotificationArchiveAllMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "NotificationArchiveAllMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "8e68541c9f52ef89d7c06d0ec3268e2e",
    "id": null,
    "metadata": {},
    "name": "NotificationArchiveAllMutation",
    "operationKind": "mutation",
    "text": "mutation NotificationArchiveAllMutation(\n  $teams: [ID!]\n) {\n  viewerNotificationArchiveAll(teams: $teams) {\n    counts {\n      id\n      unread\n      teams {\n        teamId\n        unread\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "032bf0fbfe320a92b92c9bfba9950c95";

export default node;
