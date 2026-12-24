/**
 * @generated SignedSource<<0d56a41345e7bd6a4fedcbbbc2ab2d30>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerNotificationPreferenceInput = {
  email?: boolean | null;
  inbox?: boolean | null;
  kind: string;
};
export type AccountNotificationPreferenceUpdateMutation$variables = {
  input: ViewerNotificationPreferenceInput;
};
export type AccountNotificationPreferenceUpdateMutation$data = {
  readonly viewerNotificationPreferenceUpdate: {
    readonly email: boolean;
    readonly id: string;
    readonly inbox: boolean;
    readonly kind: string;
    readonly label: string;
  };
};
export type AccountNotificationPreferenceUpdateMutation = {
  response: AccountNotificationPreferenceUpdateMutation$data;
  variables: AccountNotificationPreferenceUpdateMutation$variables;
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
    "concreteType": "NotificationPreference",
    "kind": "LinkedField",
    "name": "viewerNotificationPreferenceUpdate",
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
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AccountNotificationPreferenceUpdateMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountNotificationPreferenceUpdateMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "6be5f493d90959e7a5dcbb0c5c057a41",
    "id": null,
    "metadata": {},
    "name": "AccountNotificationPreferenceUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation AccountNotificationPreferenceUpdateMutation(\n  $input: ViewerNotificationPreferenceInput!\n) {\n  viewerNotificationPreferenceUpdate(input: $input) {\n    id\n    kind\n    label\n    email\n    inbox\n  }\n}\n"
  }
};
})();

(node as any).hash = "c642dfdab812ac7e2c0bc01a157caf0e";

export default node;
