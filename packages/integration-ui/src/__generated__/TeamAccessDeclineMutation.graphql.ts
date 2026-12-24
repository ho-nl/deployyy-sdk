/**
 * @generated SignedSource<<d7809166aa0b942eaf7d54eb6c45473b>>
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
export type TeamAccessDeclineMutation$variables = {
  input: TeamMemberRemoveInput;
};
export type TeamAccessDeclineMutation$data = {
  readonly teamAccessDecline: {
    readonly memberId: string;
  };
};
export type TeamAccessDeclineMutation = {
  response: TeamAccessDeclineMutation$data;
  variables: TeamAccessDeclineMutation$variables;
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
    "name": "teamAccessDecline",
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
    "name": "TeamAccessDeclineMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamAccessDeclineMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "a61c57edd5f971a35af1952154d2b778",
    "id": null,
    "metadata": {},
    "name": "TeamAccessDeclineMutation",
    "operationKind": "mutation",
    "text": "mutation TeamAccessDeclineMutation(\n  $input: TeamMemberRemoveInput!\n) {\n  teamAccessDecline(input: $input) {\n    memberId\n  }\n}\n"
  }
};
})();

(node as any).hash = "1a6fdca8765bccbe5cd4b5c284629a05";

export default node;
