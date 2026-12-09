import type { Metadata } from "next"
import { WorkArchive } from "@/components/sections/work-archive"

export const metadata: Metadata = {
  title: "Work — Irfan Ariff",
  description: "Motion studies: nine interactions rebuilt from reference videos, each running live.",
  openGraph: {
    title: "Work — Irfan Ariff",
    description: "Motion studies: nine interactions rebuilt from reference videos, each running live.",
    url: "/work",
    siteName: "Irfan Ariff",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Work — Irfan Ariff",
    description: "Motion studies: nine interactions rebuilt from reference videos, each running live.",
  },
}

export default function WorkPage() {
  return <WorkArchive />
}
