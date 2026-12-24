/**
 * @generated SignedSource<<8b745717b011403be60e917ced3a40e6>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TableViewInput = {
  columns: ReadonlyArray<string>;
  name: string;
  query: string;
  table: string;
};
export type TableViewCreateMutation$variables = {
  input: TableViewInput;
  team: string;
};
export type TableViewCreateMutation$data = {
  readonly tableViewCreate: {
    readonly columns: ReadonlyArray<string>;
    readonly createdBy: string;
    readonly id: string;
    readonly name: string;
    readonly query: string;
    readonly table: string;
    readonly updatedAt: string;
  };
};
export type TableViewCreateMutation = {
  response: TableViewCreateMutation$data;
  variables: TableViewCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "input"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "team"
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      },
      {
        "kind": "Variable",
        "name": "team",
        "variableName": "team"
      }
    ],
    "concreteType": "TableView",
    "kind": "LinkedField",
    "name": "tableViewCreate",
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
        "name": "table",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "name",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "query",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "columns",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "createdBy",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "updatedAt",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*:: as any*/),
      (v1/*:: as any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "TableViewCreateMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*:: as any*/),
      (v0/*:: as any*/)
    ],
    "kind": "Operation",
    "name": "TableViewCreateMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "f65b14bfd3c5e0b65e3e2dac31d649d7",
    "id": null,
    "metadata": {},
    "name": "TableViewCreateMutation",
    "operationKind": "mutation",
    "text": "mutation TableViewCreateMutation(\n  $team: ID!\n  $input: TableViewInput!\n) {\n  tableViewCreate(team: $team, input: $input) {\n    id\n    table\n    name\n    query\n    columns\n    createdBy\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "6adf2a9d78e8250bfd6d6f8a75e1fd12";

export default node;
