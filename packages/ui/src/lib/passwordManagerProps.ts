/** The credentials of the person, on the account pages: a password manager fills only these fields. */
const CREDENTIALS = ["current-password", "new-password", "one-time-code"]

/** The attributes that keep 1Password, LastPass and Dashlane off a field without a credential of the person. */
export function passwordManagerProps(autoComplete: string | undefined) {
  return autoComplete && CREDENTIALS.includes(autoComplete)
    ? {}
    : {
        autoComplete: autoComplete ?? "off",
        "data-1p-ignore": "",
        "data-lpignore": "true",
        "data-form-type": "other",
      }
}
