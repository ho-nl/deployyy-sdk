/**
 * @generated SignedSource<<352d0355bc9a9b31038778f698f27730>>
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
export type TeamAccessApproveMutation$variables = {
  input: TeamMemberRemoveInput;
};
export type TeamAccessApproveMutation$data = {
  readonly teamAccessApprove: {
    readonly memberId: string;
  };
};
export type TeamAccessApproveMutation = {
  response: TeamAccessApproveMutation$data;
  variables: TeamAccessApproveMutation$variables;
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
    "name": "teamAccessApprove",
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
    "name": "TeamAccessApproveMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamAccessApproveMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "07085016d364c06e30e3593a52250b5a",
    "id": null,
    "metadata": {},
    "name": "TeamAccessApproveMutation",
    "operationKind": "mutation",
    "text": "mutation TeamAccessApproveMutation(\n  $input: TeamMemberRemoveInput!\n) {\n  teamAccessApprove(input: $input) {\n    memberId\n  }\n}\n"
  }
};
})();

(node as any).hash = "5565ae9b5e6a818389cdd57d39be4fcf";

export default node;
