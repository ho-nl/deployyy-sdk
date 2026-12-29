"use client"

import { useLocale } from "@deployyy/ui/I18n"

import { displayNames, numberFormat } from "./intl.ts"

export type NumberFormatProps = Omit<Intl.NumberFormatOptions, "style"> & {
  value: number | bigint | Intl.StringNumericLiteral
  numberStyle?: Intl.NumberFormatOptions["style"]
  locale?: Intl.LocalesArgument
  className?: string
}

/** The parts carry `data-part`, such as `currency` or `fraction`, so CSS can style each part; `data-slot="number"` sets tabular digits. */
export function NumberFormat({
  value,
  numberStyle,
  locale,
  className,
  ...options
}: NumberFormatProps) {
  const pageLocale = useLocale()
  return (
    <span data-slot="number" className={className}>
      {numberFormat({ ...options, style: numberStyle }, locale ?? pageLocale)
        .formatToParts(value)
        .map((part, index) => (
          <span key={index} data-part={part.type}>
            {part.value}
          </span>
        ))}
    </span>
  )
}

export function CurrencyFormat(
  props: Omit<NumberFormatProps, "numberStyle" | "currency"> & {
    currency: Currency
  }
) {
  return <NumberFormat {...props} numberStyle="currency" />
}

export function PercentFormat(props: Omit<NumberFormatProps, "numberStyle">) {
  return <NumberFormat {...props} numberStyle="percent" />
}

export function UnitFormat(
  props: Omit<NumberFormatProps, "numberStyle" | "unit"> & { unit: Unit }
) {
  return <NumberFormat {...props} numberStyle="unit" />
}

/** The sign of `currency`, such as €; `full` adds the code and the name. */
export function CurrencySymbol({
  currency,
  variant = "symbol",
  locale: ownLocale,
  className,
}: {
  currency: Currency
  variant?: "symbol" | "full"
  locale?: Intl.LocalesArgument
  className?: string
}) {
  const pageLocale = useLocale()
  const locale = ownLocale ?? pageLocale
  const symbol = numberFormat({ style: "currency", currency }, locale)
    .formatToParts(1)
    .find((part) => part.type === "currency")?.value
  return (
    <span className={className}>
      {variant === "full"
        ? `${symbol} · ${currency} · ${displayNames({ type: "currency" }, locale).of(currency)}`
        : symbol}
    </span>
  )
}

/** ISO 4217 currency codes. */
export type Currency =
  | "AED"
  | "AFN"
  | "ALL"
  | "AMD"
  | "ANG"
  | "AOA"
  | "ARS"
  | "AUD"
  | "AWG"
  | "AZN"
  | "BAM"
  | "BBD"
  | "BDT"
  | "BGN"
  | "BHD"
  | "BIF"
  | "BMD"
  | "BND"
  | "BOB"
  | "BOV"
  | "BRL"
  | "BSD"
  | "BTN"
  | "BWP"
  | "BYN"
  | "BZD"
  | "CAD"
  | "CDF"
  | "CHE"
  | "CHF"
  | "CHW"
  | "CLF"
  | "CLP"
  | "CNY"
  | "COP"
  | "COU"
  | "CRC"
  | "CUP"
  | "CVE"
  | "CZK"
  | "DJF"
  | "DKK"
  | "DOP"
  | "DZD"
  | "EGP"
  | "ERN"
  | "ETB"
  | "EUR"
  | "FJD"
  | "FKP"
  | "GBP"
  | "GEL"
  | "GHS"
  | "GIP"
  | "GMD"
  | "GNF"
  | "GTQ"
  | "GYD"
  | "HKD"
  | "HNL"
  | "HTG"
  | "HUF"
  | "IDR"
  | "ILS"
  | "INR"
  | "IQD"
  | "IRR"
  | "ISK"
  | "JMD"
  | "JOD"
  | "JPY"
  | "KES"
  | "KGS"
  | "KHR"
  | "KMF"
  | "KPW"
  | "KRW"
  | "KWD"
  | "KYD"
  | "KZT"
  | "LAK"
  | "LBP"
  | "LKR"
  | "LRD"
  | "LSL"
  | "LYD"
  | "MAD"
  | "MDL"
  | "MGA"
  | "MKD"
  | "MMK"
  | "MNT"
  | "MOP"
  | "MRU"
  | "MUR"
  | "MVR"
  | "MWK"
  | "MXN"
  | "MXV"
  | "MYR"
  | "MZN"
  | "NAD"
  | "NGN"
  | "NIO"
  | "NOK"
  | "NPR"
  | "NZD"
  | "OMR"
  | "PAB"
  | "PEN"
  | "PGK"
  | "PHP"
  | "PKR"
  | "PLN"
  | "PYG"
  | "QAR"
  | "RON"
  | "RSD"
  | "RUB"
  | "RWF"
  | "SAR"
  | "SBD"
  | "SCR"
  | "SDG"
  | "SEK"
  | "SGD"
  | "SHP"
  | "SLE"
  | "SLL"
  | "SOS"
  | "SRD"
  | "SSP"
  | "STN"
  | "SVC"
  | "SYP"
  | "SZL"
  | "THB"
  | "TJS"
  | "TMT"
  | "TND"
  | "TOP"
  | "TRY"
  | "TTD"
  | "TWD"
  | "TZS"
  | "UAH"
  | "UGX"
  | "USD"
  | "USN"
  | "UYI"
  | "UYU"
  | "UYW"
  | "UZS"
  | "VED"
  | "VES"
  | "VND"
  | "VUV"
  | "WST"
  | "XAF"
  | "XAG"
  | "XAU"
  | "XBA"
  | "XBB"
  | "XBC"
  | "XBD"
  | "XCD"
  | "XDR"
  | "XOF"
  | "XPD"
  | "XPF"
  | "XPT"
  | "XSU"
  | "XTS"
  | "XUA"
  | "XXX"
  | "YER"
  | "ZAR"
  | "ZMW"
  | "ZWL"

/** The units of https://tc39.es/ecma402/#table-sanctioned-single-unit-identifiers. */
export type Unit =
  | "acre"
  | "bit"
  | "byte"
  | "celsius"
  | "centimeter"
  | "day"
  | "degree"
  | "fahrenheit"
  | "fluid-ounce"
  | "foot"
  | "gallon"
  | "gigabit"
  | "gigabyte"
  | "gram"
  | "hectare"
  | "hour"
  | "inch"
  | "kilobit"
  | "kilobyte"
  | "kilogram"
  | "kilometer"
  | "liter"
  | "megabit"
  | "megabyte"
  | "meter"
  | "microsecond"
  | "mile"
  | "mile-scandinavian"
  | "milliliter"
  | "millimeter"
  | "millisecond"
  | "minute"
  | "month"
  | "nanosecond"
  | "ounce"
  | "percent"
  | "petabyte"
  | "pound"
  | "second"
  | "stone"
  | "terabit"
  | "terabyte"
  | "week"
  | "yard"
  | "year"
