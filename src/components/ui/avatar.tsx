"use client";

import * as React from "react";
import { createAvatar } from "@dicebear/core";
import * as lorelei from "@dicebear/lorelei";
import * as notionists from "@dicebear/notionists";

import { cn } from "@/lib/utils";
import { initials } from "@/lib/data";

const sizes = {
  xs: "size-6 text-[10px]",
  sm: "size-7 text-[11px]",
  md: "size-9 text-xs",
  lg: "size-12 text-sm",
  xl: "size-16 text-base",
} as const;

/*
  Avatars follow the theme's data-avatar attribute on <html>, like the
  other component styles: illustrated (default), playful, realistic, or
  initials (on a brand tint, on the brand fill, in a brand ring, or in
  neutral rounded squares).
  Illustrated and playful faces are DiceBear's Notionists and Lorelei styles
  (CC0 art, MIT code), generated from the name. Realistic faces are photos
  of people who don't exist, made for GliaKit with an image model, in
  public/avatars: 16 women and 16 men, picked by the first name where it's
  a common one, else by the name. Either way a person keeps the same face
  everywhere.
*/
type AvatarStyle = "illustrated" | "playful" | "realistic" | "initials" | "solid" | "ring" | "square";

/** The initials styles; the brand fill pair, the brand ink and the theme's text keep their letters at AA. */
const INITIALS: Record<"initials" | "solid" | "ring" | "square", string> = {
  initials: "bg-primary/15 text-primary-ink",
  solid: "bg-primary-strong text-primary-foreground",
  ring: "bg-card text-primary-ink ring-[1.5px] ring-inset ring-primary-ink/60",
  square: "rounded-[30%] bg-foreground/10 text-foreground ring-1 ring-inset ring-border",
};

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-avatar"] });
  return () => observer.disconnect();
}
const readStyle = () => (document.documentElement.dataset.avatar as AvatarStyle | undefined) ?? "illustrated";

/** A name's number, the same every time: it picks a face and a tint. */
function hashName(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

// First names that usually belong to a woman or a man, so a photo matches the name; any other name gets either.
const FEMININE = new Set("aaliyah abigail ada adaeze adriana agnes aiko aisha akiko alejandra alexandra alice alicia alina alisha alma amal amanda amara amelia amina amira amy ana anastasia andrea angela anika anita anja ann anna anne annie antonia anya ariana ashley astrid aurora ava ayesha beatriz bella bianca brenda brianna camila carla carmen carolina caroline catherine cecilia celine charlotte chiara chloe christina claire clara claudia cleo cristina daniela daria deborah deepa diana divya dominika eleanor elena eliza elizabeth ella elsa emilia emily emma erin esther eva eve fatima fiona francesca freya gabriela gemma georgia grace hana hannah harper hazel heather helen hina hiroko holly ines ingrid irene isabel isabella isla ivy jade jana jane jasmine jennifer jessica jia jin joanna julia juliana julie kamala karen kate katherine kavya keiko kelly kim kira laila lara laura lea leah leila lena lily linda lisa lucia lucy luisa lydia madison maja malia mara margaret maria mariam marie marina marta martina mary maya mei melissa mia michelle mila mina miriam misaki molly monica nadia naomi natalia natasha nicole nina noor nora olivia paula pooja priya rachel rania rebecca rina rita rosa rose ruby ruth sabrina sakura sally samantha sana sara sarah selin seo shreya sienna simone sofia sophia sophie stella susan tara tatiana tessa tina valentina vanessa vera victoria wei-lin xin yara yasmin yuki yuna zara zoe zoey".split(" "));
const MASCULINE = new Set("aarav adam adebayo adrian ahmed aiden akira alan alberto alejandro alessandro alexander ali amir anand andre andreas andrew andy anton antonio arjun arthur ben benjamin bilal boris brandon brian bruno caleb carlos chen chris christian christopher daniel dario david dev diego dimitri dmitri dominic dylan edward eli elias emil emmanuel enzo eric erik ethan felix fernando finn francisco frank gabriel george giovanni greg hamza hans harry hassan henry hiroshi hugo ian ibrahim isaac ivan jack jacob james jamal jason javier jay jin-ho john jonas jordan-lee jorge jose joseph joshua juan julian kai karan kenji kevin kofi kwame lars leo leon liam lucas luis luka malik marco marcus mario mark martin mateo matteo matthew max michael miguel mike mohammed muhammad nathan nikhil nikolai noah oliver omar oscar owen pablo patrick paul pedro peter rafael rahul raj ravi ricardo robert rohan ryan sam samir samuel santiago sebastian sergei shawn simon stefan steven takeshi theo thomas tim tobias tom tomas tyler victor viktor vikram vincent wei william xavier yusuf zain".split(" "));
/** Faces in public/avatars: f01–f16 (women) and m01–m16 (men). */
const PHOTOS = 16;
function photo(name: string) {
  const first = (name.trim().split(/\s+/)[0] ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const h = hashName(name);
  const set = FEMININE.has(first) ? "f" : MASCULINE.has(first) ? "m" : h % 2 ? "f" : "m";
  return `/avatars/${set}${String(((h >>> 3) % PHOTOS) + 1).padStart(2, "0")}.webp`;
}
const serverStyle = (): AvatarStyle => "illustrated";

// One face per style and name, made once.
const faces = new Map<string, string>();
function face(style: "illustrated" | "playful", name: string) {
  const key = `${style}:${name}`;
  let uri = faces.get(key);
  if (!uri) {
    const options = { seed: name, scale: 110, translateY: 4 };
    uri = (style === "playful" ? createAvatar(lorelei, options) : createAvatar(notionists, options)).toDataUri();
    faces.set(key, uri);
  }
  return uri;
}

// Light backdrops behind the line-art faces, picked by name.
const TINTS = ["var(--primary)", "var(--signal-cyan)", "var(--signal-violet)", "var(--signal-orange)", "var(--signal-magenta)"];
function tint(name: string) {
  return `color-mix(in oklch, ${TINTS[hashName(name) % TINTS.length]} 32%, white)`;
}

/** A person's avatar: a face (illustrated, playful or a photo) or their initials. */
function Avatar({
  name,
  size = "md",
  look,
  className,
}: {
  name: string;
  size?: keyof typeof sizes;
  /** A style for this avatar alone; left out, it follows the theme. */
  look?: AvatarStyle;
  className?: string;
}) {
  const themed = React.useSyncExternalStore(subscribe, readStyle, serverStyle);
  const style = look ?? themed;
  if (style === "realistic") {
    return (
      <span data-slot="avatar" aria-hidden="true" className={cn("inline-flex shrink-0 overflow-hidden rounded-full bg-muted select-none", sizes[size], className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small local photo at a fixed size; next/image adds nothing here */}
        <img src={photo(name)} alt="" className="size-full object-cover" loading="lazy" decoding="async" draggable={false} />
      </span>
    );
  }
  if (style === "initials" || style === "solid" || style === "ring" || style === "square") {
    return (
      <span
        data-slot="avatar"
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full font-mono font-medium select-none",
          INITIALS[style],
          sizes[size],
          className,
        )}
      >
        {initials(name)}
      </span>
    );
  }
  return (
    <span
      data-slot="avatar"
      aria-hidden="true"
      className={cn("inline-flex shrink-0 overflow-hidden rounded-full select-none", sizes[size], className)}
      style={{ background: tint(name) }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a generated SVG data URI; next/image adds nothing here */}
      <img src={face(style === "playful" ? "playful" : "illustrated", name)} alt="" className="size-full" draggable={false} />
    </span>
  );
}

export { Avatar };
export type { AvatarStyle };
