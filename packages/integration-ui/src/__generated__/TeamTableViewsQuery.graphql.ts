/**
 * @generated SignedSource<<a5277c49855d89d7bdde0b1adb63c792>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamTableViewsQuery$variables = {
  slug: string;
  table: string;
};
export type TeamTableViewsQuery$data = {
  readonly team: {
    readonly id: string;
    readonly tableViews: ReadonlyArray<{
      readonly columns: ReadonlyArray<string>;
      readonly createdBy: string;
      readonly id: string;
      readonly name: string;
      readonly query: string;
      readonly table: string;
      readonly updatedAt: string;
    }>;
  } | null;
};
export type TeamTableViewsQuery = {
  response: TeamTableViewsQuery$data;
  variables: TeamTableViewsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "slug"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "table"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "slug",
        "variableName": "slug"
      }
    ],
    "concreteType": "Team",
    "kind": "LinkedField",
    "name": "team",
    "plural": false,
    "selections": [
      (v1/*:: as any*/),
      {
        "alias": null,
        "args": [
          {
            "kind": "Variable",
            "name": "table",
            "variableName": "table"
          }
        ],
        "concreteType": "TableView",
        "kind": "LinkedField",
        "name": "tableViews",
        "plural": true,
        "selections": [
          (v1/*:: as any*/),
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
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "TeamTableViewsQuery",
    "selections": (v2/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamTableViewsQuery",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "f8c148e4170d4290cba0e99dd18ea007",
    "id": null,
    "metadata": {},
    "name": "TeamTableViewsQuery",
    "operationKind": "query",
    "text": "query TeamTableViewsQuery(\n  $slug: String!\n  $table: String!\n) {\n  team(slug: $slug) {\n    id\n    tableViews(table: $table) {\n      id\n      table\n      name\n      query\n      columns\n      createdBy\n      updatedAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ceac61a2cb295e2ffe8e1f6599d43dab";

export default node;
