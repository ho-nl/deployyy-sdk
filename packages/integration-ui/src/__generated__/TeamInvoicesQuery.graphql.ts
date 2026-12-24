/**
 * @generated SignedSource<<5a84c1d25b2b02b423e2cb66d7238b39>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type LagoGraphQL_CurrencyEnum = "AED" | "AFN" | "ALL" | "AMD" | "ANG" | "AOA" | "ARS" | "AUD" | "AWG" | "AZN" | "BAM" | "BBD" | "BDT" | "BGN" | "BHD" | "BIF" | "BMD" | "BND" | "BOB" | "BRL" | "BSD" | "BWP" | "BYN" | "BZD" | "CAD" | "CDF" | "CHF" | "CLF" | "CLP" | "CNY" | "COP" | "CRC" | "CVE" | "CZK" | "DJF" | "DKK" | "DOP" | "DZD" | "EGP" | "ETB" | "EUR" | "FJD" | "FKP" | "GBP" | "GEL" | "GHS" | "GIP" | "GMD" | "GNF" | "GTQ" | "GYD" | "HKD" | "HNL" | "HRK" | "HTG" | "HUF" | "IDR" | "ILS" | "INR" | "IRR" | "ISK" | "JMD" | "JOD" | "JPY" | "KES" | "KGS" | "KHR" | "KMF" | "KRW" | "KWD" | "KYD" | "KZT" | "LAK" | "LBP" | "LKR" | "LRD" | "LSL" | "MAD" | "MDL" | "MGA" | "MKD" | "MMK" | "MNT" | "MOP" | "MRO" | "MUR" | "MVR" | "MWK" | "MXN" | "MYR" | "MZN" | "NAD" | "NGN" | "NIO" | "NOK" | "NPR" | "NZD" | "PAB" | "PEN" | "PGK" | "PHP" | "PKR" | "PLN" | "PYG" | "QAR" | "RON" | "RSD" | "RUB" | "RWF" | "SAR" | "SBD" | "SCR" | "SEK" | "SGD" | "SHP" | "SLL" | "SOS" | "SRD" | "STD" | "SYP" | "SZL" | "THB" | "TJS" | "TND" | "TOP" | "TRY" | "TTD" | "TWD" | "TZS" | "UAH" | "UGX" | "USD" | "UYU" | "UZS" | "VND" | "VUV" | "WST" | "XAF" | "XCD" | "XOF" | "XPF" | "YER" | "ZAR" | "ZMW" | "%future added value";
export type LagoGraphQL_InvoicePaymentStatusTypeEnum = "failed" | "pending" | "succeeded" | "%future added value";
export type LagoGraphQL_InvoiceStatusTypeEnum = "closed" | "deleted" | "draft" | "failed" | "finalized" | "generating" | "open" | "pending" | "voided" | "%future added value";
import type { GraphQLBigInt } from "./src/relay/scalars";
export type TeamInvoicesQuery$variables = {
  page: number;
  paymentStatus?: ReadonlyArray<LagoGraphQL_InvoicePaymentStatusTypeEnum> | null;
  slug: string;
  status?: ReadonlyArray<LagoGraphQL_InvoiceStatusTypeEnum> | null;
};
export type TeamInvoicesQuery$data = {
  readonly team: {
    readonly actions: {
      readonly billingManage: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
    };
    readonly displayName: string | null;
    readonly id: string;
    readonly lagoInvoices: {
      readonly collection: ReadonlyArray<{
        readonly currency: LagoGraphQL_CurrencyEnum | null;
        readonly fileUrl: string | null;
        readonly issuingDate: string;
        readonly lagoId: string;
        readonly number: string;
        readonly paymentDueDate: string;
        readonly paymentOverdue: boolean;
        readonly paymentStatus: LagoGraphQL_InvoicePaymentStatusTypeEnum;
        readonly status: LagoGraphQL_InvoiceStatusTypeEnum;
        readonly totalAmountCents: GraphQLBigInt;
        readonly totalDueAmountCents: GraphQLBigInt;
        readonly totalPaidAmountCents: GraphQLBigInt;
      }>;
      readonly metadata: {
        readonly currentPage: number;
        readonly totalCount: number;
        readonly totalPages: number;
      };
    } | null;
    readonly slug: string;
  } | null;
};
export type TeamInvoicesQuery = {
  response: TeamInvoicesQuery$data;
  variables: TeamInvoicesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "page"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "paymentStatus"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "slug"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "status"
},
v4 = [
  {
    "kind": "Variable",
    "name": "slug",
    "variableName": "slug"
  }
],
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slug",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "displayName",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "concreteType": "TeamActions",
  "kind": "LinkedField",
  "name": "actions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "TeamActionAbility",
      "kind": "LinkedField",
      "name": "billingManage",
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
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": [
    {
      "kind": "Literal",
      "name": "limit",
      "value": 25
    },
    {
      "kind": "Variable",
      "name": "page",
      "variableName": "page"
    },
    {
      "kind": "Variable",
      "name": "paymentStatus",
      "variableName": "paymentStatus"
    },
    {
      "kind": "Variable",
      "name": "status",
      "variableName": "status"
    }
  ],
  "concreteType": "LagoGraphQL_InvoiceCollection",
  "kind": "LinkedField",
  "name": "lagoInvoices",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "LagoGraphQL_InvoiceCollectionMetadata",
      "kind": "LinkedField",
      "name": "metadata",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "currentPage",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalPages",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalCount",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "LagoGraphQL_Invoice",
      "kind": "LinkedField",
      "name": "collection",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "lagoId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "number",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "status",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "paymentStatus",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "paymentOverdue",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "issuingDate",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "paymentDueDate",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "currency",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalAmountCents",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalDueAmountCents",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalPaidAmountCents",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "fileUrl",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*:: as any*/),
      (v1/*:: as any*/),
      (v2/*:: as any*/),
      (v3/*:: as any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "TeamInvoicesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*:: as any*/),
        "concreteType": "Team",
        "kind": "LinkedField",
        "name": "team",
        "plural": false,
        "selections": [
          (v5/*:: as any*/),
          (v6/*:: as any*/),
          (v7/*:: as any*/),
          (v8/*:: as any*/),
          {
            "kind": "CatchField",
            "field": (v9/*:: as any*/),
            "to": "NULL"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*:: as any*/),
      (v0/*:: as any*/),
      (v3/*:: as any*/),
      (v1/*:: as any*/)
    ],
    "kind": "Operation",
    "name": "TeamInvoicesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*:: as any*/),
        "concreteType": "Team",
        "kind": "LinkedField",
        "name": "team",
        "plural": false,
        "selections": [
          (v5/*:: as any*/),
          (v6/*:: as any*/),
          (v7/*:: as any*/),
          (v8/*:: as any*/),
          (v9/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "d7667dbd2c078ec1f2e7aa474c38ede1",
    "id": null,
    "metadata": {},
    "name": "TeamInvoicesQuery",
    "operationKind": "query",
    "text": "query TeamInvoicesQuery(\n  $slug: String!\n  $page: Int!\n  $status: [LagoGraphQL_InvoiceStatusTypeEnum!]\n  $paymentStatus: [LagoGraphQL_InvoicePaymentStatusTypeEnum!]\n) {\n  team(slug: $slug) {\n    id\n    slug\n    displayName\n    actions {\n      billingManage {\n        allowed\n        message\n      }\n    }\n    lagoInvoices(page: $page, limit: 25, status: $status, paymentStatus: $paymentStatus) {\n      metadata {\n        currentPage\n        totalPages\n        totalCount\n      }\n      collection {\n        lagoId\n        number\n        status\n        paymentStatus\n        paymentOverdue\n        issuingDate\n        paymentDueDate\n        currency\n        totalAmountCents\n        totalDueAmountCents\n        totalPaidAmountCents\n        fileUrl\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0996fd410182999d8b6b069e6ada1c4d";

export default node;
