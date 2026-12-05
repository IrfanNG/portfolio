/** Builds from github.com/IrfanNG/sites-archive shown on /work. Strongest first. */
export type ArchiveBuild = {
  n: number
  name: string
  kind: string
  line: string
  tech: string
  /** Recording in /public/archive/rec, if the build has one. */
  video?: string
  /** Poster frame in /public/archive/stills, if there is one. */
  still?: string
}

export const ARCHIVE_REPO = "https://github.com/IrfanNG/sites-archive"

export const archive: ArchiveBuild[] = [
  { n: 12, name: "Kaset", kind: "Design studio index", line: "VHS boxes ride a curved carousel inside a CRT. Captions lag behind the spin and swap in line by line.", tech: "CSS 3D · SVG filters · wheel momentum" },
  { n: 10, name: "Arca Nusa", kind: "Architecture gallery", line: "A twisting ring of photos. Every card chases its target with momentum, so spins feel heavy and land softly.", tech: "CSS transforms · exponential easing" },
  { n: 16, name: "Selekoh Motor", kind: "Motorcycle archive", line: "A strip of photos bends through a fixed diagonal fold, splitting colour at the crease.", tech: "WebGL2 fragment shader · no library" },
  { n: 13, name: "Lorong Neon", kind: "Night poster index", line: "A vertical poster carousel, then a slowly turning wireframe sphere of nodes that opens each poster.", tech: "Canvas 2D · blend modes · scroll timeline" },
  { n: 9, name: "Studio Kelana", kind: "Photographer", line: "A 12-column grid. The preloader grows into the first photo, then project strips slide sideways.", tech: "Lerp scroll · FLIP grid · crossfades" },
  { n: 17, name: "Studio Kertas", kind: "Creative studio", line: "Headings reveal letter by letter on scroll, project cards stack and shrink, awards pin and blur past.", tech: "Scroll-driven reveals · sticky stacks" },
  { n: 8, name: "Sela Pagi", kind: "Catalogue index", line: "Project cards switch on a rotating 3D cube, then unfold into a full case study you can scroll.", tech: "CSS 3D cube · canvas · timeline seek" },
  { n: 15, name: "Nusalaras", kind: "Infrastructure company", line: "A turning ring of photos, figures that count up, and panels that pin and slide sideways as you scroll.", tech: "Canvas ring · pinned scroll · counters" },
  { n: 19, name: "Teguh", kind: "Leather shoe brand", line: "Size picker with UK, EU and fitting width; store stock changes with the size you choose.", tech: "Scroll functions · stock by size" },
].map((b) => ({
  ...b,
  video: b.n === 8 ? undefined : `/archive/rec/site${b.n}.mp4`,
  still: `/archive/stills/site${b.n}.webp`,
}))

export const liveUrl = (n: number) => `/archive/site${n}/`
export const sourceUrl = (n: number) => `${ARCHIVE_REPO}/tree/main/site${n}`
