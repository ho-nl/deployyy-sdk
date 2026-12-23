import { toast as sonner } from "sonner"

/** Sonner's `toast`. An error stays until a person closes it. */
export const toast = Object.assign(
  (...args: Parameters<typeof sonner>) => sonner(...args),
  sonner,
  {
    error: (...[message, data]: Parameters<typeof sonner.error>) =>
      sonner.error(message, { duration: Infinity, closeButton: true, ...data }),
  }
)
