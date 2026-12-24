import { graphql } from "react-relay"

export const op_0 = graphql`
query TeamBillingQuery($slug: String!, $product: String!) {
  billingProductPlans(product: $product) @catch(to: NULL) {
    code
    name
    description
    interval
    amountCents
    currency
    isDefault
    features {
      code
      enabled
      limit
      unlimited
    }
  }
  team(slug: $slug) {
    id
    orgId
    slug
    displayName
    personal
    actions {
      billingManage {
        allowed
        message
      }
      budgetUpdate {
        allowed
        message
      }
    }
    productEntitlements(product: $product) @catch(to: NULL) {
      planCode
      subscriptionStatus
      paymentMethodRequired
      features {
        code
        enabled
        limit
        unlimited
      }
    }
    teamSubscriptions @catch(to: NULL) {
      externalId
      kind
      productSlug
      planCode
      planName
      amountCents
      currency
      interval
      status
    }
    billingAccount @catch(to: NULL) {
      id
      requiresPaymentMethod
      customer {
        externalId
        name
        legalName
        email
        addressLine1
        addressLine2
        zipcode
        city
        state
        country
        currency
        taxIdentificationNumber
      }
      paymentMethods {
        id
        method
        cardLabel
        lastDigits
        expiryDate
        default
      }
    }
    budget @catch(to: NULL) {
      amountCents
      currency
      pauseProduction
      webhookUrl
    }
    billingSpend @catch(to: NULL) {
      currency
      from
      to
      amountCents
      previousAmountCents
      averageAmountCents
    }
  }
}
`

export const op_1 = graphql`
mutation TeamProductPlanChangeMutation($teamId: ID!, $product: String!, $planCode: String!) {
  teamProductPlanChange(teamId: $teamId, product: $product, planCode: $planCode) {
    planCode
    subscriptionStatus
    paymentMethodRequired
    features {
      code
      enabled
      limit
      unlimited
    }
  }
}
`

export const op_2 = graphql`
mutation TeamBillingPaymentSetupMutation($input: TeamBillingPaymentSetupInput!) {
  teamBillingPaymentSetup(input: $input) {
    url
    message
  }
}
`

export const op_3 = graphql`
mutation TeamBillingPaymentMethodDefaultMutation($input: TeamBillingPaymentMethodInput!) {
  teamBillingPaymentMethodDefault(input: $input) {
    id
    requiresPaymentMethod
    paymentMethods {
      id
      method
      cardLabel
      lastDigits
      expiryDate
      default
    }
  }
}
`

export const op_4 = graphql`
mutation TeamBillingPaymentMethodRemoveMutation($input: TeamBillingPaymentMethodInput!) {
  teamBillingPaymentMethodRemove(input: $input) {
    id
    requiresPaymentMethod
    paymentMethods {
      id
      method
      cardLabel
      lastDigits
      expiryDate
      default
    }
  }
}
`

export const op_5 = graphql`
mutation TeamBillingProfileUpdateMutation($input: TeamBillingProfileInput!) {
  teamBillingProfileUpdate(input: $input) {
    id
    customer {
      legalName
      email
      addressLine1
      addressLine2
      zipcode
      city
      state
      country
      taxIdentificationNumber
    }
  }
}
`

export const op_6 = graphql`
mutation TeamBudgetUpdateMutation($input: TeamBudgetUpdateInput!) {
  teamBudgetUpdate(input: $input) {
    team {
      id
      budget {
        amountCents
        currency
        pauseProduction
        webhookUrl
      }
    }
  }
}
`

export const op_7 = graphql`
mutation TeamBudgetRemoveMutation($input: TeamBudgetRemoveInput!) {
  teamBudgetRemove(input: $input) {
    team {
      id
      budget {
        amountCents
        currency
      }
    }
  }
}
`

export const op_8 = graphql`
query TeamInvoicesQuery($slug: String!, $page: Int!, $status: [LagoGraphQL_InvoiceStatusTypeEnum!], $paymentStatus: [LagoGraphQL_InvoicePaymentStatusTypeEnum!]) {
  team(slug: $slug) {
    id
    slug
    displayName
    actions {
      billingManage {
        allowed
        message
      }
    }
    lagoInvoices(
      page: $page
      limit: 25
      status: $status
      paymentStatus: $paymentStatus
    ) @catch(to: NULL) {
      metadata {
        currentPage
        totalPages
        totalCount
      }
      collection {
        lagoId
        number
        status
        paymentStatus
        paymentOverdue
        issuingDate
        paymentDueDate
        currency
        totalAmountCents
        totalDueAmountCents
        totalPaidAmountCents
        fileUrl
      }
    }
  }
}
`

export const op_9 = graphql`
mutation TeamBillingInvoicePayMutation($input: TeamBillingInvoicePayInput!) {
  teamBillingInvoicePay(input: $input) {
    url
    message
  }
}
`

export const op_10 = graphql`
query TeamInvoiceDetailQuery($slug: String!, $invoiceId: ID!) {
  team(slug: $slug) {
    id
    slug
    displayName
    actions {
      billingManage {
        allowed
        message
      }
    }
    lagoInvoice(lagoId: $invoiceId) @catch(to: NULL) {
      lagoId
      number
      status
      paymentStatus
      paymentOverdue
      issuingDate
      paymentDueDate
      currency
      subTotalExcludingTaxesAmountCents
      totalAmountCents
      totalDueAmountCents
      totalPaidAmountCents
      fileUrl
      fees {
        itemName
        invoiceDisplayName
        units
        amountCents
      }
    }
  }
}
`
