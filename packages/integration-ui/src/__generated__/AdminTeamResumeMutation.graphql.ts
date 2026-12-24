/**
 * @generated SignedSource<<45985dd18ba3065986b02b2f9f4f0799>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamSuspensionReason = "MANUAL" | "UNPAID" | "%future added value";
export type TeamResumeInput = {
  clientMutationId?: string | null;
  teamId: string;
};
export type AdminTeamResumeMutation$variables = {
  input: TeamResumeInput;
};
export type AdminTeamResumeMutation$data = {
  readonly teamResume: {
    readonly team: {
      readonly id: string;
      readonly suspension: {
        readonly reason: TeamSuspensionReason;
      } | null;
    } | null;
  };
};
export type AdminTeamResumeMutation = {
  response: AdminTeamResumeMutation$data;
  variables: AdminTeamResumeMutation$variables;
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
    "name": "teamResume",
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
    "name": "AdminTeamResumeMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AdminTeamResumeMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "c89b5baa8df1dac7f5b754f365ac7e68",
    "id": null,
    "metadata": {},
    "name": "AdminTeamResumeMutation",
    "operationKind": "mutation",
    "text": "mutation AdminTeamResumeMutation(\n  $input: TeamResumeInput!\n) {\n  teamResume(input: $input) {\n    team {\n      id\n      suspension {\n        reason\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8040cae800a4f4dd783d21378046df57";

export default node;
