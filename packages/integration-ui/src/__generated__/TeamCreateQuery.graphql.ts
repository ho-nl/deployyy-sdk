/**
 * @generated SignedSource<<3959b983694ef4dcc991ccf2ee8c0714>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamCreateQuery$variables = Record<PropertyKey, never>;
export type TeamCreateQuery$data = {
  readonly viewer: {
    readonly id: string;
    readonly teamCreation: {
      readonly allowed: boolean;
      readonly documents: ReadonlyArray<{
        readonly href: string;
        readonly slug: string;
        readonly title: string;
      }>;
      readonly legalVersion: string;
      readonly message: string | null;
    } | null;
  } | null;
};
export type TeamCreateQuery = {
  response: TeamCreateQuery$data;
  variables: TeamCreateQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Viewer",
    "kind": "LinkedField",
    "name": "viewer",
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
        "concreteType": "TeamCreation",
        "kind": "LinkedField",
        "name": "teamCreation",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "allowed",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "message",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "legalVersion",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "TeamCreationDocument",
            "kind": "LinkedField",
            "name": "documents",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "slug",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "title",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "href",
                "storageKey": null
              }
            ],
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
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "TeamCreateQuery",
    "selections": (v0/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "TeamCreateQuery",
    "selections": (v0/*:: as any*/)
  },
  "params": {
    "cacheID": "1591c65b1680532a43b6247ef4931032",
    "id": null,
    "metadata": {},
    "name": "TeamCreateQuery",
    "operationKind": "query",
    "text": "query TeamCreateQuery {\n  viewer {\n    id\n    teamCreation {\n      allowed\n      message\n      legalVersion\n      documents {\n        slug\n        title\n        href\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "06d52ea9aed48dbe965d018a686f38bc";

export default node;
