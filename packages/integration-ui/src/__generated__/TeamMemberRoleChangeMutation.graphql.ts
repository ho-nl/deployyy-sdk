/**
 * @generated SignedSource<<33056a7089ff4a2339456390aa8fc7d9>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamRole = "BILLING" | "DEVELOPER" | "OWNER" | "VIEWER" | "%future added value";
export type TeamMemberRoleChangeInput = {
  clientMutationId?: string | null;
  memberId: string;
  role: TeamRole;
  teamId: string;
};
export type TeamMemberRoleChangeMutation$variables = {
  input: TeamMemberRoleChangeInput;
};
export type TeamMemberRoleChangeMutation$data = {
  readonly teamMemberRoleChange: {
    readonly member: {
      readonly id: string;
      readonly role: TeamRole | null;
    } | null;
    readonly memberId: string;
  };
};
export type TeamMemberRoleChangeMutation = {
  response: TeamMemberRoleChangeMutation$data;
  variables: TeamMemberRoleChangeMutation$variables;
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
    "concreteType": "TeamMemberMutationPayload",
    "kind": "LinkedField",
    "name": "teamMemberRoleChange",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "memberId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "TeamMember",
        "kind": "LinkedField",
        "name": "member",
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
            "name": "role",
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
    "name": "TeamMemberRoleChangeMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamMemberRoleChangeMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "1933e639075de6d618dcede29f8c8517",
    "id": null,
    "metadata": {},
    "name": "TeamMemberRoleChangeMutation",
    "operationKind": "mutation",
    "text": "mutation TeamMemberRoleChangeMutation(\n  $input: TeamMemberRoleChangeInput!\n) {\n  teamMemberRoleChange(input: $input) {\n    memberId\n    member {\n      id\n      role\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "228e17945b9e0bfce5d8c1b2c6586e63";

export default node;
