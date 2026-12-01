/*
  What the registry installs as lib/data.ts beside the Avatar: the one helper
  it needs. In the kit itself the same function lives in src/lib/data.ts,
  with the demo data.
*/

/** Initials for Avatar, e.g. "Sarah Chen" -> "SC". */
export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
