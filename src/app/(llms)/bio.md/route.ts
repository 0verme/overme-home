import { markdownResponse } from "@/features/blog/lib/publishing"
import { renderBiography } from "@/features/portfolio/lib/biography"

export const dynamic = "force-static"

export function GET() {
  return markdownResponse(renderBiography("zh"))
}
