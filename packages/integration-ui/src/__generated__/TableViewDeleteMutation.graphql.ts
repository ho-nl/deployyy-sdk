/**
 * @generated SignedSource<<30ac871aa2e63026020eb536168ab4bd>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TableViewDeleteMutation$variables = {
  id: string;
};
export type TableViewDeleteMutation$data = {
  readonly tableViewDelete: string;
};
export type TableViewDeleteMutation = {
  response: TableViewDeleteMutation$data;
  variables: TableViewDeleteMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "kind": "ScalarField",
    "name": "tableViewDelete",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "TableViewDeleteMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TableViewDeleteMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "2f4376125b5d41bef2326cb0016f5294",
    "id": null,
    "metadata": {},
    "name": "TableViewDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation TableViewDeleteMutation(\n  $id: ID!\n) {\n  tableViewDelete(id: $id)\n}\n"
  }
};
})();

(node as any).hash = "b620cfcf86ced63d5b1bee58a0357eb9";

export default node;
