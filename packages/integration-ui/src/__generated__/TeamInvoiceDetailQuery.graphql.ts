/**
 * @generated SignedSource<<38d7325994388edb4afc2e43607e61bf>>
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
export type TeamInvoiceDetailQuery$variables = {
  invoiceId: string;
  slug: string;
};
export type TeamInvoiceDetailQuery$data = {
  readonly team: {
    readonly actions: {
      readonly billingManage: {
        readonly allowed: boolean;
        readonly message: string | null;
      };
    };
    readonly displayName: string | null;
    readonly id: string;
    readonly lagoInvoice: {
      readonly currency: LagoGraphQL_CurrencyEnum | null;
      readonly fees: ReadonlyArray<{
        readonly amountCents: GraphQLBigInt;
        readonly invoiceDisplayName: string | null;
        readonly itemName: string;
        readonly units: number;
      }> | null;
      readonly fileUrl: string | null;
      readonly issuingDate: string;
      readonly lagoId: string;
      readonly number: string;
      readonly paymentDueDate: string;
      readonly paymentOverdue: boolean;
      readonly paymentStatus: LagoGraphQL_InvoicePaymentStatusTypeEnum;
      readonly status: LagoGraphQL_InvoiceStatusTypeEnum;
      readonly subTotalExcludingTaxesAmountCents: GraphQLBigInt;
      readonly totalAmountCents: GraphQLBigInt;
      readonly totalDueAmountCents: GraphQLBigInt;
      readonly totalPaidAmountCents: GraphQLBigInt;
    } | null;
    readonly slug: string;
  } | null;
};
export type TeamInvoiceDetailQuery = {
  response: TeamInvoiceDetailQuery$data;
  variables: TeamInvoiceDetailQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "invoiceId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "slug"
},
v2 = [
  {
    "kind": "Variable",
    "name": "slug",
    "variableName": "slug"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slug",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "displayName",
  "storageKey": null
},
v6 = {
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
v7 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "lagoId",
      "variableName": "invoiceId"
    }
  ],
  "concreteType": "LagoGraphQL_Invoice",
  "kind": "LinkedField",
  "name": "lagoInvoice",
  "plural": false,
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
      "name": "subTotalExcludingTaxesAmountCents",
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
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "LagoGraphQL_Fee",
      "kind": "LinkedField",
      "name": "fees",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "itemName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "invoiceDisplayName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "units",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "amountCents",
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
      (v1/*:: as any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "TeamInvoiceDetailQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*:: as any*/),
        "concreteType": "Team",
        "kind": "LinkedField",
        "name": "team",
        "plural": false,
        "selections": [
          (v3/*:: as any*/),
          (v4/*:: as any*/),
          (v5/*:: as any*/),
          (v6/*:: as any*/),
          {
            "kind": "CatchField",
            "field": (v7/*:: as any*/),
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
      (v1/*:: as any*/),
      (v0/*:: as any*/)
    ],
    "kind": "Operation",
    "name": "TeamInvoiceDetailQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*:: as any*/),
        "concreteType": "Team",
        "kind": "LinkedField",
        "name": "team",
        "plural": false,
        "selections": [
          (v3/*:: as any*/),
          (v4/*:: as any*/),
          (v5/*:: as any*/),
          (v6/*:: as any*/),
          (v7/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "7069d7f4b18083538f321cb5e097726d",
    "id": null,
    "metadata": {},
    "name": "TeamInvoiceDetailQuery",
    "operationKind": "query",
    "text": "query TeamInvoiceDetailQuery(\n  $slug: String!\n  $invoiceId: ID!\n) {\n  team(slug: $slug) {\n    id\n    slug\n    displayName\n    actions {\n      billingManage {\n        allowed\n        message\n      }\n    }\n    lagoInvoice(lagoId: $invoiceId) {\n      lagoId\n      number\n      status\n      paymentStatus\n      paymentOverdue\n      issuingDate\n      paymentDueDate\n      currency\n      subTotalExcludingTaxesAmountCents\n      totalAmountCents\n      totalDueAmountCents\n      totalPaidAmountCents\n      fileUrl\n      fees {\n        itemName\n        invoiceDisplayName\n        units\n        amountCents\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "836d4728dce7ea0a327806acaa877000";

export default node;
