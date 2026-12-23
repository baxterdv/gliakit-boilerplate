// Builds the kit's components as a shadcn registry, so each one installs on its own with `npx shadcn add`.
// Run with `npm run registry:build`. It writes registry.json, has the shadcn CLI build public/r from it, then
// makes one change to the built components (see "asChild" at the end).
//
// Two items carry what the components share:
//   tokens  the extra colour tokens and control-height utilities the components use, read from globals.css.
//           They sit beside the project's own theme: nothing a project already has is changed.
//   theme   the GliaKit palette, light and dark. Optional: add it for the kit's own look.
// Every component is one more item: its file from src/components/ui, the npm packages it imports, and the
// other items it needs, found from its imports.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import postcss from "postcss";

/**
 * Where the built registry is served. Items name each other by full address, so they install with no set-up.
 * To try a build before it is published, serve the output yourself and name that place in REGISTRY_BASE.
 */
const BASE = process.env.REGISTRY_BASE ?? "https://www.gliakit.com/r";
const HOMEPAGE = "https://www.gliakit.com";
const address = (name) => `${BASE}/${name}.json`;

const root = new URL("../", import.meta.url).pathname;
const read = (path) => readFileSync(root + path, "utf8");

// ---- The stylesheet ------------------------------------------------------------------------------------------

const css = postcss.parse(read("src/app/globals.css"));
const one = (value) => value.replace(/\s+/g, " ").trim();
/** A block's custom properties, without the leading dashes. */
const customProps = (node) => {
  const out = {};
  node?.each((d) => {
    if (d.type === "decl" && d.prop.startsWith("--")) out[d.prop.slice(2)] = one(d.value);
  });
  return out;
};
const rule = (selector) => css.nodes.find((n) => n.type === "rule" && n.selector === selector);
const themeBlock = customProps(css.nodes.find((n) => n.type === "atrule" && n.name === "theme"));
// The kit's :root is its dark mode; .light and .dark set each mode. A value only :root has is the same in both.
const base = customProps(rule(":root"));
const light = { ...base, ...customProps(rule(".light")) };
const dark = { ...base, ...customProps(rule(".dark")) };

/** The colour names every shadcn project already maps in its own stylesheet. */
const STANDARD = new Set(
  [
    "background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary",
    "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground", "accent",
    "accent-foreground", "destructive", "border", "input", "ring", "chart-1", "chart-2", "chart-3", "chart-4",
    "chart-5", "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground", "sidebar-accent",
    "sidebar-accent-foreground", "sidebar-border", "sidebar-ring",
  ].map((name) => `color-${name}`),
);

// The kit's own Tailwind names (bg-primary-strong, text-diff-add, text-eyebrow…), mapped as globals.css maps them.
const tokenTheme = {};
for (const [name, value] of Object.entries(themeBlock)) {
  if ((name.startsWith("color-") && !STANDARD.has(name)) || name.startsWith("text-")) tokenTheme[name] = value;
}
// Without the GliaKit theme a project has no deeper brand shade: its own brand colour stands in.
tokenTheme["color-primary-strong"] = "var(--primary-strong, var(--primary))";
tokenTheme["color-signal-violet-strong"] = "var(--signal-violet-strong, var(--signal-violet))";
tokenTheme["font-heading"] = "var(--studio-font-heading, var(--font-sans))";

/** The values behind those names that a project's theme doesn't have: status, signal and chart-gradient colours. */
const TOKEN_VALUES = [
  "warning", "warning-foreground", "diff-add", "diff-add-bg", "diff-remove", "diff-remove-bg", "signal-violet",
  "signal-cyan", "signal-magenta", "signal-orange", "signal-red", "gradient-signal", "gradient-signal-135",
  "gradient-signal-loop", "chart-from", "chart-to",
];
const pick = (from, names) => {
  const out = {};
  for (const name of names) {
    if (!(name in from)) throw new Error(`globals.css no longer sets --${name}`);
    out[name] = from[name];
  }
  return out;
};

// The control heights (h-control, size-control…) and the glossy button shadow, as utilities.
// In the kit, cn() knows the control heights, so a later h-6 replaces h-control (src/lib/utils.ts). A project's own
// cn() doesn't, and both classes would stay. So here the control heights carry no weight (:where), and any
// ordinary height or size class beside them wins, as it does in the kit.
const tokenCss = {};
css.each((n) => {
  if (n.type === "atrule" && n.name === "utility") tokenCss[`@utility ${n.params}`] = { ":where(&)": declarations(n) };
});
const utilities = css.nodes.find((n) => n.type === "atrule" && n.name === "layer" && n.params === "utilities");
const glossy = (selector) => declarations(utilities.nodes.find((n) => n.type === "rule" && n.selector === selector));
tokenCss["@utility shadow-glossy"] = { ...glossy(".shadow-glossy"), "&:hover": glossy(".shadow-glossy:hover") };
// On a touch screen every control is at least 44px tall.
tokenCss["@layer base"] = { "@media (pointer: coarse)": { ":root": { "--control-min": "2.75rem" } } };

function declarations(node) {
  const out = {};
  node.each((d) => {
    if (d.type === "decl") out[d.prop] = one(d.value);
  });
  return out;
}

/**
 * The whole palette of a mode, for the optional theme. A value that waits on a Studio theme's own variable
 * (`var(--chart-1-light, #6d4aff)`) is given as its plain default: no Studio theme is set in a project that
 * installs from the registry.
 */
const palette = (mode) =>
  Object.fromEntries(
    Object.entries(mode)
      .filter(([name]) => !name.startsWith("studio-"))
      .map(([name, value]) => [name, value.replace(/var\(--([\w-]+),\s*([^()]+)\)/g, (all, ref, fallback) => (ref in mode ? all : fallback.trim()))]),
  );
const radii = Object.fromEntries(Object.entries(themeBlock).filter(([name]) => name.startsWith("radius-")));

// ---- The components ------------------------------------------------------------------------------------------

/** [title, category, description] for each file in src/components/ui. A new component needs a line here. */
const META = {
  accordion: ["Accordion", "data-display", "Stacked sections that expand and collapse, built on Radix Accordion, for FAQs and long settings pages."],
  "alert-dialog": ["Alert dialog", "overlays", "A modal that interrupts to confirm an action, with a title, a description and cancel and confirm buttons, built on Radix Alert Dialog."],
  alert: ["Alert", "feedback", "An inline notice with a status icon, a title, an optional description and an optional action."],
  "area-chart": ["Area chart", "data-display", "A dependency-free SVG area chart in the theme's chart colours, with an optional previous period drawn as a dashed line."],
  avatar: ["Avatar", "data-display", "An avatar generated from a name: an illustrated face (DiceBear) or initials, in five sizes, so a person keeps the same face everywhere."],
  badge: ["Badge", "data-display", "A small pill for status and labels, in neutral, accent, success, warning, error and outline variants."],
  "brand-art": ["Brand art", "data-display", "Image placeholders drawn in the theme's colours: covers, thumbnails and banners without image files, the same for the same seed."],
  "brand-pictures": ["Brand pictures", "data-display", "Gives the components below it an app's own pictures by name, with brand art drawn wherever there is none."],
  breadcrumb: ["Breadcrumb", "navigation", "Breadcrumb path navigation that wraps without breaking words, plus Pagination with previous, next and numbered pages."],
  "button-group": ["Button group", "actions", "Joins related buttons into one segmented control, with optional text and separator parts."],
  button: ["Button", "actions", "Triggers an action, in solid, gradient, outline, secondary, ghost, soft and destructive variants, in sizes that follow the theme's control height."],
  "card-extras": ["Card extras", "data-display", "Adds a status line, an action row or a note above or below a card's own content, from outside the card."],
  card: ["Card", "data-display", "A surface for grouping content, with header, content, footer and media parts, plus StatCard for a figure with its trend."],
  chart: ["Chart", "data-display", "Dependency-free charts in the theme's colours: a bar chart, a labelled progress row, rings and a sparkline."],
  checkbox: ["Checkbox", "forms", "A box for turning an option on or off, with an indeterminate state, built on Radix Checkbox."],
  chip: ["Chip", "actions", "Compact, selectable and dismissible tags for filters, labels and multi-select values."],
  "circular-progress": ["Circular progress", "feedback", "A radial progress ring with an optional percentage in the centre, in status colours and any pixel size."],
  collapsible: ["Collapsible", "data-display", "Shows and hides a region of content from a trigger, built on Radix Collapsible."],
  combobox: ["Combobox", "forms", "A searchable select: an input-styled trigger opens a popover that filters options as you type."],
  command: ["Command palette", "overlays", "A ⌘K command palette that searches grouped pages and actions, with full keyboard navigation."],
  "context-menu": ["Context menu", "overlays", "A menu of actions that opens on right-click or long press, built on Radix Context Menu."],
  "date-picker": ["Date picker", "forms", "Picks one date from a single-month calendar in a popover, with full keyboard navigation and no date library."],
  "date-range-picker": ["Date range picker", "forms", "Picks a start and end date from two months side by side, with quick presets and Cancel and Apply buttons."],
  dialog: ["Dialog", "overlays", "A centred modal over a scrim, with a title bar, a body and a footer, built on Radix Dialog."],
  drawer: ["Drawer", "overlays", "A panel that slides up from the bottom of the screen, the mobile-friendly cousin of Sheet."],
  "dropdown-menu": ["Dropdown menu", "overlays", "A menu of actions that opens from a trigger, with groups, checkbox items, sub-menus and a destructive item style, built on Radix Dropdown Menu."],
  "empty-state": ["Empty state", "feedback", "A zero-data placeholder with an icon, a title, a description and a call to action, in full and compact sizes."],
  "file-upload": ["File upload", "forms", "A drag-and-drop zone with click-to-browse, plus file rows that show upload progress, success and retryable errors."],
  "hover-card": ["Hover card", "overlays", "A small card that opens when its trigger is hovered or focused, built on Radix Hover Card."],
  "input-group": ["Input group", "forms", "Wraps an input with leading or trailing icons, text and buttons in one bordered control."],
  input: ["Input", "forms", "Single-line and multi-line text fields, plus Field and Label for a label, helper text and a validation message."],
  kbd: ["Kbd", "data-display", "Key caps for keyboard shortcuts, alone or grouped, that never break between their characters."],
  list: ["List", "data-display", "Tappable rows in a bordered surface, each with an optional leading icon, a subtitle and a trailing chevron."],
  "otp-input": ["OTP input", "forms", "One box per digit for verification codes, with auto-advance, backspace, arrow keys and paste."],
  popover: ["Popover", "overlays", "A floating panel anchored to its trigger, built on Radix Popover."],
  progress: ["Progress", "feedback", "A horizontal progress bar in status colours, with the status in words for screen readers, built on Radix Progress."],
  radio: ["Radio group", "forms", "A group of options where exactly one is selected, built on Radix Radio Group."],
  select: ["Select", "forms", "An input-styled dropdown for picking one option from a short list, built on Radix Select."],
  separator: ["Separator", "data-display", "A horizontal or vertical rule between groups of content, built on Radix Separator."],
  sheet: ["Sheet", "overlays", "A panel that slides in from the left or right edge over a scrim, for detail views, edit forms and filters."],
  skeleton: ["Skeleton", "feedback", "A pulsing placeholder in the shape of content that is still loading."],
  slider: ["Slider", "forms", "Picks a number from a continuous or stepped range by dragging a thumb along a track, built on Radix Slider."],
  spinner: ["Spinner", "feedback", "An indeterminate loading indicator in three sizes that takes the colour of its text."],
  stepper: ["Stepper", "navigation", "Segmented progress for multi-step flows: a bar and a numbered label per step, filled up to the current one."],
  switch: ["Switch", "forms", "A toggle for settings that take effect immediately, built on Radix Switch."],
  "table-toolbar": ["Table toolbar", "data-display", "Sits above a data table with search, filters and actions, and becomes a bulk-action bar when rows are selected."],
  table: ["Table", "data-display", "Table primitives with sortable header cells, built on native table elements so data, sorting and selection stay yours."],
  tabs: ["Tabs", "navigation", "Switches between related views in one place, as a segmented list or an underlined line list, built on Radix Tabs."],
  toast: ["Toast", "feedback", "A compact notification with a status icon, a message and an optional dismiss button, ready to wire to your own state."],
  "toggle-group": ["Toggle group", "actions", "A set of toggles where one or several can be on, built on Radix Toggle Group."],
  toggle: ["Toggle", "actions", "A two-state button that is either on or off, built on Radix Toggle."],
  tooltip: ["Tooltip", "overlays", "A small label that appears on hover or keyboard focus, on any side of its trigger, built on Radix Tooltip."],
};

const UI = "src/components/ui/";
const names = readdirSync(root + UI)
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => file.slice(0, -4))
  .sort();

const components = names.map((name) => {
  const meta = META[name];
  if (!meta) throw new Error(`${UI}${name}.tsx has no line in META (registry/build.mjs)`);
  const [title, category, description] = meta;
  const packages = new Set();
  const items = new Set(["tokens"]);
  const files = [{ path: `${UI}${name}.tsx`, type: "registry:ui" }];
  for (const [, from] of read(`${UI}${name}.tsx`).matchAll(/from\s+"([^"]+)"/g)) {
    if (from === "react" || from === "@/lib/utils") continue;
    if (from.startsWith("@/components/ui/")) items.add(from.slice("@/components/ui/".length));
    // The avatar's one helper lives in the kit's demo data; the registry ships that helper alone.
    else if (from === "@/lib/data") files.push({ path: "registry/lib/data.ts", type: "registry:lib", target: "@lib/data.ts" });
    else if (from.startsWith("@/") || from.startsWith(".")) throw new Error(`${name}.tsx imports ${from}, which the registry doesn't ship`);
    else packages.add(from.startsWith("@") ? from.split("/").slice(0, 2).join("/") : from.split("/")[0]);
  }
  for (const item of items) {
    if (item !== "tokens" && !names.includes(item)) throw new Error(`${name}.tsx imports a missing component: ${item}`);
  }
  return {
    name,
    type: "registry:ui",
    title,
    description,
    ...(packages.size > 0 && { dependencies: [...packages].sort() }),
    registryDependencies: [...items].map(address),
    files,
    categories: [category],
  };
});
for (const name of Object.keys(META)) {
  if (!names.includes(name)) throw new Error(`META has a line for ${name}, but ${UI}${name}.tsx is gone`);
}

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "gliakit",
  homepage: HOMEPAGE,
  items: [
    {
      name: "tokens",
      type: "registry:style",
      title: "GliaKit tokens",
      description:
        "The extra colour tokens and control-height utilities the GliaKit components use: brand shades that keep text at AA contrast, status and signal colours, and h-control sizes. Added beside your own theme; every component brings it along.",
      cssVars: { theme: tokenTheme, light: pick(light, TOKEN_VALUES), dark: pick(dark, TOKEN_VALUES) },
      css: tokenCss,
    },
    {
      name: "theme",
      type: "registry:theme",
      title: "GliaKit theme",
      description:
        "The GliaKit palette in light and dark: electric violet on cold neutrals, with the kit's 6, 8, 12 and 16px radius scale. Optional: the components work with your own theme too.",
      registryDependencies: [address("tokens")],
      cssVars: { theme: radii, light: palette(light), dark: palette(dark) },
    },
    ...components,
  ],
};

writeFileSync(root + "registry.json", JSON.stringify(registry, null, 2) + "\n");
console.log(`registry.json: ${registry.items.length} items (${components.length} components, tokens and theme)`);

// ---- The built items -----------------------------------------------------------------------------------------

const out = resolve(root, process.env.REGISTRY_OUT ?? "public/r");
// The CLI lists every item as it goes; its output is shown only when it fails.
try {
  execFileSync("npx", ["shadcn", "build", "--output", out], { cwd: root, stdio: "pipe" });
} catch (error) {
  process.stderr.write(String(error.stdout ?? "") + String(error.stderr ?? ""));
  throw new Error("shadcn build failed");
}

// asChild. In a project set up on Base UI (a "base-…" style), the shadcn CLI rewrites every `asChild` it finds in an
// installed file to Base UI's `render`. These components are built on Radix whatever the project uses, so that
// rewrite breaks them. Passed as a spread, the prop is the same to Radix and is left alone by the CLI.
const AS_CHILD = /(<[A-Z][\w.]*(?:\s[^<>]*)?)\sasChild(?=\s|\/?>)/g;
let spread = 0;
for (const { name } of components) {
  const path = `${out}/${name}.json`;
  const item = JSON.parse(readFileSync(path, "utf8"));
  for (const file of item.files) {
    file.content = file.content.replace(AS_CHILD, (_, before) => {
      spread++;
      return `${before} {...{ asChild: true }}`;
    });
    if (/<[A-Z][^<>]*\sasChild[\s>]/.test(file.content)) throw new Error(`${name}: an asChild is left in the built item`);
  }
  writeFileSync(path, JSON.stringify(item, null, 2) + "\n");
}
console.log(`${out}: built, ${spread} asChild props passed as spreads`);
