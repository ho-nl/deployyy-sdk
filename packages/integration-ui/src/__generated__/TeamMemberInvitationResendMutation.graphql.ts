/**
 * @generated SignedSource<<6086aa7ee975f103244e05579c889858>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamMemberRemoveInput = {
  clientMutationId?: string | null;
  memberId: string;
  teamId: string;
};
export type TeamMemberInvitationResendMutation$variables = {
  input: TeamMemberRemoveInput;
};
export type TeamMemberInvitationResendMutation$data = {
  readonly teamMemberInvitationResend: {
    readonly memberId: string;
  };
};
export type TeamMemberInvitationResendMutation = {
  response: TeamMemberInvitationResendMutation$data;
  variables: TeamMemberInvitationResendMutation$variables;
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
    "name": "teamMemberInvitationResend",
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
    "name": "TeamMemberInvitationResendMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamMemberInvitationResendMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "2b978c8d27285c128933666912e3b118",
    "id": null,
    "metadata": {},
    "name": "TeamMemberInvitationResendMutation",
    "operationKind": "mutation",
    "text": "mutation TeamMemberInvitationResendMutation(\n  $input: TeamMemberRemoveInput!\n) {\n  teamMemberInvitationResend(input: $input) {\n    memberId\n  }\n}\n"
  }
};
})();

(node as any).hash = "a0e2f6b4efee66900944dc3cf3bf8f7b";

export default node;
