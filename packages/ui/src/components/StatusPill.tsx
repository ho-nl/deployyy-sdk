import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"

const statusPillVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center rounded-full bg-(--pill-color) bg-(image:--button-glow) text-xs font-medium whitespace-nowrap text-(--pill-text) shadow-[0_1px_0.5px_-0.5px_var(--pill-outer),0_1px_2px_-0.5px_var(--pill-outer),0_4px_6px_-2px_var(--pill-outer),0_2px_3px_-1.5px_var(--pill-outer),inset_0_0_4px_1px_var(--pill-inner),inset_0_0_4px_2px_rgb(255_255_255/0.1),inset_0_0_12px_-6px_rgb(255_255_255/0.75)] [&>svg]:shrink-0 [&>svg]:text-current",
  {
    variants: {
      tone: {
        critical:
          "[--pill-color:var(--button-primary-critical)] [--pill-inner:#f50000] [--pill-outer:rgb(229_0_0/0.16)] [--pill-text:var(--button-primary-critical-foreground)]",
        warning:
          "[--pill-color:oklch(0.7194_0.2136_47.51)] [--pill-inner:oklch(0.7894_0.2136_47.51)] [--pill-outer:oklch(0.7194_0.2136_47.51/0.22)] [--pill-text:#ffffff]",
        caution:
          "[--pill-color:oklch(0.8849_0.2086_94.82)] [--pill-inner:oklch(0.9349_0.2086_94.82)] [--pill-outer:oklch(0.8849_0.2086_94.82/0.22)] [--pill-text:oklch(0.2708_0.0638_90.28)]",
        waiting:
          "[--pill-color:oklch(0.6_0.22_293)] [--pill-inner:oklch(0.68_0.22_293)] [--pill-outer:oklch(0.6_0.22_293/0.22)] [--pill-text:#ffffff]",
        info: "[--pill-color:oklch(0.72_0.19_235)] [--pill-inner:oklch(0.8_0.19_235)] [--pill-outer:oklch(0.72_0.19_235/0.22)] [--pill-text:#ffffff]",
        success:
          "[--pill-color:oklch(0.7477_0.2647_137.07)] [--pill-inner:oklch(0.8177_0.2647_137.07)] [--pill-outer:oklch(0.7477_0.2647_137.07/0.22)] [--pill-text:#ffffff]",
        neutral:
          "[--pill-color:oklch(0.65_0_0)] [--pill-inner:oklch(0.73_0_0)] [--pill-outer:oklch(0.65_0_0/0.14)] [--pill-text:#ffffff]",
        subdued:
          "[--pill-color:oklch(0.85_0_0)] [--pill-inner:oklch(0.9_0_0)] [--pill-outer:oklch(0.85_0_0/0.14)] [--pill-text:#4a4a4a]",
        off: "[--pill-color:#ffffff] [--pill-inner:rgb(0_0_0/0.22)] [--pill-outer:rgb(0_0_0/0.06)] [--pill-text:var(--foreground)]",
      },
      size: {
        default: "size-5 [&>svg]:size-3!",
        large: "size-7 [&>svg]:size-3.5!",
      },
    },
    defaultVariants: { tone: "neutral", size: "default" },
  }
)

/** The icon of a state in a circle: the smallest primary critical button without a label, in the Polaris accent colour of its tone. `large` is the state of a change and of its steps. */
function StatusPill({
  className,
  tone,
  size,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof statusPillVariants>) {
  return (
    <span
      data-slot="status-pill"
      className={cn(statusPillVariants({ tone, size }), className)}
      {...props}
    />
  )
}

export { StatusPill }
