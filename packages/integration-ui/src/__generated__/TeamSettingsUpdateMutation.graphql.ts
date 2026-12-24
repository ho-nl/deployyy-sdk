/**
 * @generated SignedSource<<1f7ff27f0fb0c118b16926e8ac50d62b>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamUpdateInput = {
  clientMutationId?: string | null;
  settings: TeamSettingsInput;
  teamId: string;
};
export type TeamSettingsInput = {
  displayName?: string | null;
  iconAccount?: string | null;
  iconUrl?: string | null;
  requireMfa?: boolean | null;
  separateProductionSecrets?: boolean | null;
  slug?: string | null;
};
export type TeamSettingsUpdateMutation$variables = {
  input: TeamUpdateInput;
};
export type TeamSettingsUpdateMutation$data = {
  readonly teamUpdate: {
    readonly team: {
      readonly displayName: string | null;
      readonly icon: string | null;
      readonly iconAccount: string | null;
      readonly iconUrl: string | null;
      readonly id: string;
      readonly requireMfa: boolean | null;
      readonly slug: string;
    } | null;
  };
};
export type TeamSettingsUpdateMutation = {
  response: TeamSettingsUpdateMutation$data;
  variables: TeamSettingsUpdateMutation$variables;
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
    "name": "teamUpdate",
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
            "kind": "ScalarField",
            "name": "slug",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "displayName",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "iconUrl",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "iconAccount",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "icon",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "requireMfa",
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
    "name": "TeamSettingsUpdateMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamSettingsUpdateMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "679cce8304fae605ee69acf297efa599",
    "id": null,
    "metadata": {},
    "name": "TeamSettingsUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation TeamSettingsUpdateMutation(\n  $input: TeamUpdateInput!\n) {\n  teamUpdate(input: $input) {\n    team {\n      id\n      slug\n      displayName\n      iconUrl\n      iconAccount\n      icon\n      requireMfa\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "08b7ee5feb269f14a545dbf4664afc78";

export default node;
