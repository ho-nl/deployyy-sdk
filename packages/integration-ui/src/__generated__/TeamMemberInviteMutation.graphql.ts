/**
 * @generated SignedSource<<8521c3c72af220ddc43924c6744d78fa>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamRole = "BILLING" | "DEVELOPER" | "OWNER" | "VIEWER" | "%future added value";
export type TeamMemberInviteInput = {
  account: string;
  clientMutationId?: string | null;
  role: TeamRole;
  teamId: string;
};
export type TeamMemberInviteMutation$variables = {
  input: TeamMemberInviteInput;
};
export type TeamMemberInviteMutation$data = {
  readonly teamMemberInvite: {
    readonly memberId: string;
  };
};
export type TeamMemberInviteMutation = {
  response: TeamMemberInviteMutation$data;
  variables: TeamMemberInviteMutation$variables;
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
    "name": "teamMemberInvite",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "memberId",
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
    "name": "TeamMemberInviteMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamMemberInviteMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "3d95987b03d1695751010e94061e7361",
    "id": null,
    "metadata": {},
    "name": "TeamMemberInviteMutation",
    "operationKind": "mutation",
    "text": "mutation TeamMemberInviteMutation(\n  $input: TeamMemberInviteInput!\n) {\n  teamMemberInvite(input: $input) {\n    memberId\n  }\n}\n"
  }
};
})();

(node as any).hash = "d573deab83fef5d6be247974bc6c1667";

export default node;
