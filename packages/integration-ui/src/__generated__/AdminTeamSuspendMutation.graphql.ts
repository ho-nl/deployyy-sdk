/**
 * @generated SignedSource<<f30e5694ec07e05734a0a28a3ef9e9ab>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamSuspensionReason = "MANUAL" | "UNPAID" | "%future added value";
export type TeamSuspendInput = {
  clientMutationId?: string | null;
  reason: TeamSuspensionReason;
  teamId: string;
};
export type AdminTeamSuspendMutation$variables = {
  input: TeamSuspendInput;
};
export type AdminTeamSuspendMutation$data = {
  readonly teamSuspend: {
    readonly team: {
      readonly id: string;
      readonly suspension: {
        readonly reason: TeamSuspensionReason;
      } | null;
    } | null;
  };
};
export type AdminTeamSuspendMutation = {
  response: AdminTeamSuspendMutation$data;
  variables: AdminTeamSuspendMutation$variables;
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
    "concreteType": "TeamMutationPayload",
    "kind": "LinkedField",
    "name": "teamSuspend",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Team",
        "kind": "LinkedField",
        "name": "team",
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
            "concreteType": "TeamSuspension",
            "kind": "LinkedField",
            "name": "suspension",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "reason",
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
    "name": "AdminTeamSuspendMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AdminTeamSuspendMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "9ce10b6e04a37dce37b4767fef8573b2",
    "id": null,
    "metadata": {},
    "name": "AdminTeamSuspendMutation",
    "operationKind": "mutation",
    "text": "mutation AdminTeamSuspendMutation(\n  $input: TeamSuspendInput!\n) {\n  teamSuspend(input: $input) {\n    team {\n      id\n      suspension {\n        reason\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "787c0f1ab5242a8f92878b3052afe612";

export default node;
