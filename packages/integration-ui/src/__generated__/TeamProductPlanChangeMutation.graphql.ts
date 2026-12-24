/**
 * @generated SignedSource<<0a6196fa64152d407ba7eb381c48b38d>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamProductPlanChangeMutation$variables = {
  planCode: string;
  product: string;
  teamId: string;
};
export type TeamProductPlanChangeMutation$data = {
  readonly teamProductPlanChange: {
    readonly features: ReadonlyArray<{
      readonly code: string;
      readonly enabled: boolean;
      readonly limit: number | null;
      readonly unlimited: boolean;
    }>;
    readonly paymentMethodRequired: boolean;
    readonly planCode: string;
    readonly subscriptionStatus: string;
  };
};
export type TeamProductPlanChangeMutation = {
  response: TeamProductPlanChangeMutation$data;
  variables: TeamProductPlanChangeMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "planCode"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "product"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "teamId"
},
v3 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "planCode",
        "variableName": "planCode"
      },
      {
        "kind": "Variable",
        "name": "product",
        "variableName": "product"
      },
      {
        "kind": "Variable",
        "name": "teamId",
        "variableName": "teamId"
      }
    ],
    "concreteType": "BillingProductEntitlements",
    "kind": "LinkedField",
    "name": "teamProductPlanChange",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "planCode",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "subscriptionStatus",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "paymentMethodRequired",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "BillingProductFeature",
        "kind": "LinkedField",
        "name": "features",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "code",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "enabled",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "limit",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "unlimited",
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
    "argumentDefinitions": [
      (v0/*:: as any*/),
      (v1/*:: as any*/),
      (v2/*:: as any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "TeamProductPlanChangeMutation",
    "selections": (v3/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*:: as any*/),
      (v1/*:: as any*/),
      (v0/*:: as any*/)
    ],
    "kind": "Operation",
    "name": "TeamProductPlanChangeMutation",
    "selections": (v3/*:: as any*/)
  },
  "params": {
    "cacheID": "93002403426d8db2828aa2f5c2898e10",
    "id": null,
    "metadata": {},
    "name": "TeamProductPlanChangeMutation",
    "operationKind": "mutation",
    "text": "mutation TeamProductPlanChangeMutation(\n  $teamId: ID!\n  $product: String!\n  $planCode: String!\n) {\n  teamProductPlanChange(teamId: $teamId, product: $product, planCode: $planCode) {\n    planCode\n    subscriptionStatus\n    paymentMethodRequired\n    features {\n      code\n      enabled\n      limit\n      unlimited\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "6026010584d11224ba0731ffff70783f";

export default node;
