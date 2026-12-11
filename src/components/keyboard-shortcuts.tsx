"use client"

import { usePathname } from "next/navigation"
import { useRouter } from "@bprogress/next/app"
import { useHotkeys } from "react-hotkeys-hook"

import { trackEvent } from "@/lib/events"

export function KeyboardShortcuts() {
  const router = useRouter()
  const prefix = usePathname().match(/^\/en(?:\/|$)/) ? "/en" : ""

  const navigate = (path: string, keys: string) => {
    trackEvent({
      name: "keyboard_shortcut_navigate",
      properties: { path, keys },
    })
    router.push(path)
  }

  useHotkeys("g>h", () => navigate(prefix || "/", "g>h"))
  useHotkeys("g>l", () => navigate(`${prefix}/blog`, "g>l"))
  useHotkeys("g>i", () => navigate("/insights", "g>i"))

  return null
}
