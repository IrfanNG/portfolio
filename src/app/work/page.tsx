import type { Metadata } from "next"
import { WorkArchive } from "@/components/sections/work-archive"

export const metadata: Metadata = {
  title: "Work — Irfan Ariff",
  description: "Motion studies: nine interactions rebuilt from reference videos, each running live.",
}

export default function WorkPage() {
  return <WorkArchive />
}
