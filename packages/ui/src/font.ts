import { Geist_Mono, Inter } from "next/font/google"

import { cn } from "./lib/utils.ts"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

/** The class of `<html>`: the font variables and the default font. */
export const fontClassName = cn(
  "antialiased",
  fontMono.variable,
  "font-sans",
  inter.variable
)
