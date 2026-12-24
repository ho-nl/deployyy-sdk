/**
 * @generated SignedSource<<633753a3f8825d1f6a4947c80a2fa42a>>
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
export type TableViewUpdateMutation$variables = {
  id: string;
  input: TableViewInput;
};
export type TableViewUpdateMutation$data = {
  readonly tableViewUpdate: {
    readonly columns: ReadonlyArray<string>;
    readonly createdBy: string;
    readonly id: string;
    readonly name: string;
    readonly query: string;
    readonly table: string;
    readonly updatedAt: string;
  };
};
export type TableViewUpdateMutation = {
  response: TableViewUpdateMutation$data;
  variables: TableViewUpdateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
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
        "name": "id",
        "variableName": "id"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "TableView",
    "kind": "LinkedField",
    "name": "tableViewUpdate",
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
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "TableViewUpdateMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TableViewUpdateMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "fdfb040c3d587820a0cdede7fac06c1f",
    "id": null,
    "metadata": {},
    "name": "TableViewUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation TableViewUpdateMutation(\n  $id: ID!\n  $input: TableViewInput!\n) {\n  tableViewUpdate(id: $id, input: $input) {\n    id\n    table\n    name\n    query\n    columns\n    createdBy\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "a3558416848a41a51f9da041d1e94662";

export default node;
