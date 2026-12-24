/**
 * @generated SignedSource<<a2ba10e408b0c66a26304f2a899d03c7>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamLegalAcceptInput = {
  clientMutationId?: string | null;
  teamId: string;
  version: string;
};
export type TeamLegalAcceptMutation$variables = {
  input: TeamLegalAcceptInput;
};
export type TeamLegalAcceptMutation$data = {
  readonly teamLegalAccept: {
    readonly team: {
      readonly id: string;
      readonly legal: {
        readonly accepted: {
          readonly at: string;
          readonly by: string;
          readonly version: string;
        } | null;
        readonly current: string;
        readonly required: boolean;
      };
    } | null;
  };
};
export type TeamLegalAcceptMutation = {
  response: TeamLegalAcceptMutation$data;
  variables: TeamLegalAcceptMutation$variables;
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
    "concreteType": "TeamMutationPayload",
    "kind": "LinkedField",
    "name": "teamLegalAccept",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Team",
        "kind": "LinkedField",
        "name": "team",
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
            "concreteType": "TeamLegalStanding",
            "kind": "LinkedField",
            "name": "legal",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "current",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "required",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "TeamLegalAcceptance",
                "kind": "LinkedField",
                "name": "accepted",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "version",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "at",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "by",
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
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "TeamLegalAcceptMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamLegalAcceptMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "d9bdc061b7e3fb4e8a2ea1addd0d42b5",
    "id": null,
    "metadata": {},
    "name": "TeamLegalAcceptMutation",
    "operationKind": "mutation",
    "text": "mutation TeamLegalAcceptMutation(\n  $input: TeamLegalAcceptInput!\n) {\n  teamLegalAccept(input: $input) {\n    team {\n      id\n      legal {\n        current\n        required\n        accepted {\n          version\n          at\n          by\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c1adbed002ac655464eaa5b47ccf25d7";

export default node;
