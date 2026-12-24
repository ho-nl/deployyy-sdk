/**
 * @generated SignedSource<<a237cd8a1859695e171428a2ada807e8>>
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
export type TeamMemberRemoveMutation$variables = {
  input: TeamMemberRemoveInput;
};
export type TeamMemberRemoveMutation$data = {
  readonly teamMemberRemove: {
    readonly memberId: string;
  };
};
export type TeamMemberRemoveMutation = {
  response: TeamMemberRemoveMutation$data;
  variables: TeamMemberRemoveMutation$variables;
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
    "name": "teamMemberRemove",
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
    "name": "TeamMemberRemoveMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamMemberRemoveMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "75ddbe1b7e228ad80e46d167f5fbba44",
    "id": null,
    "metadata": {},
    "name": "TeamMemberRemoveMutation",
    "operationKind": "mutation",
    "text": "mutation TeamMemberRemoveMutation(\n  $input: TeamMemberRemoveInput!\n) {\n  teamMemberRemove(input: $input) {\n    memberId\n  }\n}\n"
  }
};
})();

(node as any).hash = "579b698f5bea741f91dd074b6ea94b41";

export default node;
