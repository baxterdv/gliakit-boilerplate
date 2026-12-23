"use client";

import * as React from "react";

import { BrandArt as Art } from "@/components/ui/brand-art";

/**
 * An app's own pictures (an imported app's covers, photos and illustrations), by the words each belongs with:
 * lower-case letters and digits, to a stored picture's id or address.
 */
export type PictureIndex = Record<string, string>;

const Pictures = React.createContext<PictureIndex | null>(null);

/** Gives every block below it the app's own pictures. */
export function PicturesProvider({ value, children }: { value: PictureIndex | null | undefined; children: React.ReactNode }) {
  return <Pictures.Provider value={value ?? null}>{children}</Pictures.Provider>;
}

/** Words as the index keys them. */
export const pictureKey = (words: string) => words.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** The picture that belongs with these words: the same words, or (for a name a card shortened) the ones that start the same. */
export function pictureFor(index: PictureIndex, words: string): string | undefined {
  const key = pictureKey(words);
  if (key.length < 3) return undefined;
  if (index[key]) return index[key];
  if (key.length < 8) return undefined;
  for (const [label, id] of Object.entries(index)) if (label.length >= 8 && (label.startsWith(key) || key.startsWith(label))) return id;
  return undefined;
}

/**
 * BrandArt as the kit's blocks draw it: an item the app has a real picture of shows that picture, whole, in the
 * place its art would take. Art drawn as a backdrop (no glyph) or as a pattern stays art.
 */
export function BrandArt(props: React.ComponentProps<typeof Art>) {
  const index = React.useContext(Pictures);
  if (props.src || !index || props.glyph === false || (props.kind && props.kind !== "placeholder")) return <Art {...props} />;
  const src = pictureFor(index, props.seed);
  return src ? <Art {...props} src={src} fit="contain" className={`${props.className ?? ""} bg-muted/50`} /> : <Art {...props} />;
}
