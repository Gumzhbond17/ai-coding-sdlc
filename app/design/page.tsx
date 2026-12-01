import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { PRODUCTS } from "@/lib/catalog";
import {
  bullets, refsIn, resolve, resolveTypography, section, subsection, subsections,
  table, tableLookup, tokens, typographyStyle, type ComponentSpec,
} from "@/lib/design";
import ProductCard from "@/app/ui/product-card";
import StoreProvider from "@/app/ui/store-provider";
import CopyButton from "./copy-button";
import Breadcrumb from "@/app/ui/breadcrumb";
import DialogDemo from "./dialog-demo";
import InContextStepper from "./stepper-demo";
import styles from "./design.module.css";

export const metadata: Metadata = {
  title: `Design System · ${tokens.name}`,
  description: `Style guide generated from DESIGN.md — ${tokens.name}`,
};

const NAV = [
  ["overview", "Overview"],
  ["colors", "Colors"],
  ["typography", "Typography"],
  ["spacing", "Spacing"],
  ["radius", "Radius"],
  ["elevation", "Elevation"],
  ["components", "Components"],
  ["in-context", "In context"],
  ["pages", "Page patterns"],
  ["guidelines", "Do's & Don'ts"],
  ["responsive", "Responsive"],
  ["prompts", "Agent prompts"],
] as const;

/* ---------- helpers ---------- */

// Minimal inline markdown: **bold** and `code`.
function Md({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) =>
        part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong>
        : part.startsWith("`") ? <code key={i}>{part.slice(1, -1)}</code>
        : part,
      )}
    </>
  );
}

const firstParagraph = (text: string) => text.split(/\n\s*\n/).find((p) => p.trim() && !p.trim().startsWith("-") && !p.trim().startsWith("|") && !p.trim().startsWith("#"))?.trim() ?? "";
const intro = (text: string) => text.split(/^### /m)[0];
const isColor = (v: string) => /^#|^rgb|^hsl|^oklch/.test(v);
const VARIANT = /-(hover|active|added|pressed|focus|disabled)$/;

const SAMPLE_LABELS: Record<string, string> = {
  "button-primary": "Add To Cart",
  "button-category": "SHOP BY CATEGORY",
  "button-light": "Shop Now",
  "search-bar": "I'm searching for...",
  "text-input": "youremail@domain.com",
  "badge-sale": "Save 15%",
  "badge-count": "3",
  "countdown-pill": "⏱ Expires in: 05 : 42 : 17",
  tab: "Raw Meats",
  toast: "1 × Whole Milk added to cart",
  "button-outline": "Cancel",
  "button-danger": "Remove",
  "dialog-overlay": "scrim · 50% ink",
  "dialog-surface": "Save address?",
  "dialog-close": "✕",
  breadcrumb: "Home / Raw Meats / Beef Mince",
  "qty-stepper": "−   1   +",
  "qty-stepper-lg": "−   1   +",
  "button-primary-lg": "Add To Cart",
  "gallery-thumb": "🥩",
  "perk-row": "🚚 Same-day delivery before 2 PM",
};

function sampleLabel(base: string, spec: ComponentSpec) {
  return SAMPLE_LABELS[base] ?? (spec.size !== undefined ? "›" : base);
}

function componentStyle(spec: ComponentSpec): CSSProperties {
  const size = spec.size !== undefined ? resolve(spec.size) : undefined;
  return {
    ...typographyStyle(resolveTypography(spec.typography)),
    background: spec.backgroundColor !== undefined ? resolve(spec.backgroundColor) : undefined,
    color: spec.textColor !== undefined ? resolve(spec.textColor) : undefined,
    border: spec.borderColor !== undefined ? `1px solid ${resolve(spec.borderColor)}` : undefined,
    borderRadius: spec.rounded !== undefined ? resolve(spec.rounded) : undefined,
    padding: spec.padding !== undefined ? resolve(spec.padding) : undefined,
    height: size ?? (spec.height !== undefined ? resolve(spec.height) : undefined),
    width: size ?? (spec.width !== undefined ? resolve(spec.width) : undefined),
  };
}

/* ---------- data derived from DESIGN.md ---------- */

const overview = section("Visual Theme");

const colorSection = section("Color Palette");
const colorGroups = subsections(colorSection).map((g) => ({
  title: g.title,
  items: bullets(g.text).flatMap((b) => {
    const names = refsIn(b, "colors").filter((n) => n in tokens.colors);
    const label = /^\*\*(.+?)\*\*/.exec(b)?.[1];
    const role = b.includes("):") ? b.slice(b.indexOf("):") + 2).trim() : "";
    return names.map((name) => ({ name, label: names.length > 1 ? name : label ?? name, role }));
  }),
}));
const documented = new Set(colorGroups.flatMap((g) => g.items.map((i) => i.name)));
const undocumented = Object.keys(tokens.colors).filter((n) => !documented.has(n));
if (undocumented.length) colorGroups.push({ title: "Other", items: undocumented.map((name) => ({ name, label: name, role: "" })) });

const typeSection = section("Typography");
// One entry per font stack, with the tokens that use it (e.g. Quicksand → display/heading tokens).
const fontStacks = Object.entries(tokens.typography).reduce<{ family: string; names: string[] }[]>((acc, [name, t]) => {
  const family = t.fontFamily ?? "";
  const hit = acc.find((f) => f.family === family);
  if (hit) hit.names.push(name);
  else acc.push({ family, names: [name] });
  return acc;
}, []);
const primaryFont = (family: string) => family.split(",")[0].trim().replace(/^["']|["']$/g, "");
const typeUse = tableLookup(subsection(typeSection, "Hierarchy"), "typography", 5);

const layoutSection = section("Layout");
const spacingUse = tableLookup(subsection(layoutSection, "Spacing System"), "spacing", 2);

const depthSection = section("Depth");
const elevation = table(intro(depthSection)).slice(1);
const radiusUse = tableLookup(subsection(depthSection, "Shapes"), "rounded", 2);

const componentSection = section("Component");
const componentBullets = subsections(componentSection).flatMap((s) => bullets(s.text));
const componentGroups = Object.entries(tokens.components).reduce<Record<string, [string, ComponentSpec][]>>((acc, [name, spec]) => {
  (acc[name.replace(VARIANT, "")] ??= []).push([name, spec]);
  return acc;
}, {});

const guidelines = section("Do's and Don'ts");
const responsive = section("Responsive");
const breakpoints = table(subsection(responsive, "Breakpoints"));
const prompts = section("Agent Prompt");
const pagePatterns = subsections(section("Page Patterns"));
// Example route for each pattern in DESIGN.md §10 (a sale product shows every price state).
const PATTERN_ROUTES: Record<string, string> = {
  "Product Detail": `/products/${PRODUCTS.find((p) => p.sale)!.id}`,
  "Search Results": "/search?q=beef",
};

// Featured so the hover-only actions are visible in the preview
const sampleProduct = { ...PRODUCTS.find((p) => p.sale)!, featured: true };

/* ---------- page ---------- */

export default function DesignPage() {
  return (
    <StoreProvider>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <span className="logo-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2" /><circle cx="9" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /></svg>
          </span>
          <strong>{tokens.name}</strong>
          <span className={styles.muted}>Design System</span>
          {tokens.version ? <span className={styles.chip}>{tokens.version}</span> : null}
          <Link href="/" className={styles.back}>View storefront →</Link>
        </div>
      </header>

      <div className={styles.shell}>
        <nav className={styles.sidenav} aria-label="Design system sections">
          {NAV.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>

        <main className={styles.main}>
          {/* ---------- Hero ---------- */}
          <section className={styles.hero}>
            <p className={styles.eyebrow}>DESIGN.md</p>
            <h1>{tokens.name}</h1>
            <p className={styles.lede}>{tokens.description}</p>
            <ul className={styles.stats}>
              <li><b>{Object.keys(tokens.colors).length}</b> colors</li>
              <li><b>{Object.keys(tokens.typography).length}</b> type styles</li>
              <li><b>{Object.keys(tokens.spacing).length}</b> spacing steps</li>
              <li><b>{Object.keys(tokens.rounded).length}</b> radii</li>
              <li><b>{Object.keys(tokens.components).length}</b> component tokens</li>
            </ul>
            <div className={styles.strip} aria-hidden="true">
              {["primary", "primary-dark", "primary-soft", "ink", "surface", "sale", "success", "link"].filter((n) => tokens.colors[n]).map((n) => (
                <span key={n} style={{ background: tokens.colors[n] }} />
              ))}
            </div>
          </section>

          {/* ---------- Overview ---------- */}
          <section id="overview" className={styles.section}>
            <SectionHead index="01" title="Visual Theme & Atmosphere" />
            <p className={styles.prose}><Md text={firstParagraph(overview)} /></p>
            <ul className={styles.bullets}>
              {bullets(overview).map((b, i) => <li key={i}><Md text={b} /></li>)}
            </ul>
          </section>

          {/* ---------- Colors ---------- */}
          <section id="colors" className={styles.section}>
            <SectionHead index="02" title="Color Palette & Roles" />
            {colorGroups.map((g) => (
              <div key={g.title} className={styles.group}>
                <h3>{g.title}</h3>
                <div className={styles.swatches}>
                  {g.items.map((c) => (
                    <figure key={c.name} className={styles.swatch}>
                      <div className={styles.swatchColor} style={{ background: tokens.colors[c.name] }} />
                      <figcaption>
                        <strong>{c.label}</strong>
                        <code>{`{colors.${c.name}}`}</code>
                        <CopyButton value={tokens.colors[c.name]} />
                        {c.role ? <p><Md text={c.role} /></p> : null}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ))}
          </section>

          {/* ---------- Typography ---------- */}
          <section id="typography" className={styles.section}>
            <SectionHead index="03" title="Typography" />
            {fontStacks.map(({ family, names }) => (
              <div key={family} className={styles.fontCard}>
                <div className={styles.aa} style={{ fontFamily: family }}>Aa</div>
                <div>
                  <h3>{primaryFont(family)}</h3>
                  <code className={styles.block}>{family}</code>
                  <p className={styles.fontUse}>Used by {names.map((n) => `{typography.${n}}`).join(", ")}</p>
                  <p className={styles.glyphs} style={{ fontFamily: family }}>ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz<br />0123456789 $ % ★ ✓ × → ⏱</p>
                </div>
              </div>
            ))}
            <div className={styles.typeScale}>
              {Object.entries(tokens.typography).map(([name, t]) => (
                <div key={name} className={styles.typeRow}>
                  <div className={styles.typeMeta}>
                    <code>{`{typography.${name}}`}</code>
                    <span>{t.fontSize} · {t.fontWeight} · {t.lineHeight}{t.letterSpacing ? ` · ${t.letterSpacing}` : ""}</span>
                    {typeUse[name] ? <small>{typeUse[name]}</small> : null}
                  </div>
                  <div className={styles.typeSample} style={typographyStyle(t)}>
                    {/caps/.test(name) || name === "micro" ? <span style={{ textTransform: "uppercase" }}>Shop by category</span> : "Fresh groceries, delivered today"}
                  </div>
                </div>
              ))}
            </div>
            <ul className={styles.bullets}>
              {bullets(subsection(typeSection, "Principles")).map((b, i) => <li key={i}><Md text={b} /></li>)}
            </ul>
          </section>

          {/* ---------- Spacing ---------- */}
          <section id="spacing" className={styles.section}>
            <SectionHead index="04" title="Layout & Spacing" />
            <div className={styles.spaceList}>
              {Object.entries(tokens.spacing).map(([name, v]) => {
                const px = parseFloat(String(v));
                return (
                  <div key={name} className={styles.spaceRow}>
                    <code>{`{spacing.${name}}`}</code>
                    <span className={styles.spaceValue}>{String(v)}</span>
                    {px <= 200 ? <span className={styles.spaceBar} style={{ width: px }} /> : <span className={styles.spaceWide}>max content width</span>}
                    <small>{spacingUse[name]}</small>
                  </div>
                );
              })}
            </div>
            <div className={styles.twoCol}>
              <div>
                <h3>Grid & Container</h3>
                <ul className={styles.bullets}>{bullets(subsection(layoutSection, "Grid & Container")).map((b, i) => <li key={i}><Md text={b} /></li>)}</ul>
              </div>
              <div>
                <h3>Whitespace Philosophy</h3>
                <p className={styles.prose}><Md text={subsection(layoutSection, "Whitespace Philosophy").trim()} /></p>
              </div>
            </div>
          </section>

          {/* ---------- Radius ---------- */}
          <section id="radius" className={styles.section}>
            <SectionHead index="05" title="Shapes · Border Radius" />
            <div className={styles.tiles}>
              {Object.entries(tokens.rounded).map(([name, v]) => (
                <div key={name} className={styles.tile}>
                  <div className={styles.radiusBox} style={{ borderRadius: v }} />
                  <code>{`{rounded.${name}}`}</code>
                  <span>{v}</span>
                  <small>{radiusUse[name]}</small>
                </div>
              ))}
            </div>
          </section>

          {/* ---------- Elevation ---------- */}
          <section id="elevation" className={styles.section}>
            <SectionHead index="06" title="Depth & Elevation" />
            <div className={styles.tiles}>
              {elevation.map(([level, raw, use]) => {
                const value = resolve(raw.replace(/`/g, ""));
                const style: CSSProperties =
                  value === "none" ? {}
                  : value.startsWith("drop-shadow") ? { filter: value }
                  : value.includes("solid") ? { border: value }
                  : { boxShadow: value };
                return (
                  <div key={level} className={styles.tile}>
                    <div className={styles.elevBox} style={style}>{level}</div>
                    <code>{raw.replace(/`/g, "")}</code>
                    <small>{use}</small>
                  </div>
                );
              })}
            </div>
            <p className={styles.prose}><Md text={firstParagraph(intro(depthSection))} /></p>
          </section>

          {/* ---------- Components (token specs) ---------- */}
          <section id="components" className={styles.section}>
            <SectionHead index="07" title="Component Tokens" />
            <p className={styles.prose}>Each preview below is rendered only from the <code>components</code> tokens in DESIGN.md, with references resolved.</p>
            <div className={styles.components}>
              {Object.entries(componentGroups).map(([base, variants]) => {
                const note = componentBullets.find((b) => b.includes(`\`${base}\``));
                return (
                  <article key={base} className={styles.compCard}>
                    <div className={styles.compPreview}>
                      {variants.map(([name, spec]) => (
                        <div key={name} className={styles.compVariant}>
                          <div className={styles.compSample} style={componentStyle(spec)}>
                            {sampleLabel(base, spec)}
                          </div>
                          <small>{name.match(VARIANT)?.[1] ?? "default"}</small>
                        </div>
                      ))}
                    </div>
                    <h3>{base}</h3>
                    {note ? <p className={styles.compNote}><Md text={note.replace(/^\*\*.+?\*\*\s*\(`[^`]+`\):\s*/, "")} /></p> : null}
                    <dl className={styles.props}>
                      {Object.entries(variants[0][1]).map(([k, v]) => {
                        const resolved = resolve(v);
                        return (
                          <div key={k}>
                            <dt>{k}</dt>
                            <dd>
                              {isColor(resolved) ? <i style={{ background: resolved }} /> : null}
                              <code>{String(v)}</code>
                              {resolved !== String(v) && !String(v).startsWith("{typography") ? <span>{resolved}</span> : null}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </article>
                );
              })}
            </div>
            <DialogDemo />
          </section>

          {/* ---------- In context (real storefront components) ---------- */}
          <section id="in-context" className={styles.section}>
            <SectionHead index="08" title="Components in Context" />
            <p className={styles.prose}>The same components as used on the storefront — interactive.</p>
            <div className={styles.contextGrid}>
              <div className={styles.contextCell}>
                <h3>Buttons</h3>
                <div className={styles.row}>
                  <div style={{ width: 160 }}><button type="button" className="btn-primary">Add To Cart</button></div>
                  <div style={{ width: 160 }}><button type="button" className="btn-primary added">Added ✓</button></div>
                  <div style={{ width: 160 }}><button type="button" className="btn-primary" disabled>Out of stock</button></div>
                  <a href="#in-context" className="btn-cat">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
                    Shop by category
                  </a>
                </div>
                <div className={`${styles.row} ${styles.onSurface}`}>
                  <a href="#in-context" className="btn-light">Shop Now</a>
                  <div className="arrows" style={{ marginLeft: 0 }}>
                    <button type="button" className="arrow" aria-label="Previous">‹</button>
                    <button type="button" className="arrow is-active" aria-label="Next">›</button>
                  </div>
                </div>
              </div>

              <div className={styles.contextCell}>
                <h3>Badges & indicators</h3>
                <div className={styles.row}>
                  <span className="sale-tag" style={{ position: "static" }}>Save 15%</span>
                  <span className="countdown">⏱ Expires in: 05 : 42 : 17</span>
                  <span className="icon-btn" style={{ marginRight: 8 }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
                    <span className="count">3</span>
                  </span>
                  <div className="stars"><b>★★★★☆</b>(12)</div>
                </div>
                <div style={{ maxWidth: 240 }}>
                  <div className="progress"><i style={{ width: "72%" }} /></div>
                  <div className="sold">Sold: 18/25</div>
                </div>
              </div>

              <div className={styles.contextCell}>
                <h3>Inputs</h3>
                <form className="search" role="search" style={{ maxWidth: "none" }}>
                  <label className="sr-only" htmlFor="dsCat">Category</label>
                  <select id="dsCat"><option>All categories</option></select>
                  <label className="sr-only" htmlFor="dsQ">Search products</label>
                  <input id="dsQ" type="search" placeholder="I'm searching for..." />
                  <button type="button" aria-label="Search">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                  </button>
                </form>
                <div className="field" style={{ marginTop: 12 }}>
                  <label className="sr-only" htmlFor="dsEmail">Email</label>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
                  <input id="dsEmail" type="email" placeholder="youremail@domain.com" />
                </div>
                <p className="form-msg err">Please enter a valid email.</p>
                <p className="form-msg ok">Thanks! Check your inbox for your 15% code.</p>
              </div>

              <div className={styles.contextCell}>
                <h3>Tabs</h3>
                <div className="tabs" role="tablist">
                  <button type="button" role="tab" aria-selected="true">All</button>
                  <button type="button" role="tab" aria-selected="false">Fruits &amp; Vegetables</button>
                  <button type="button" role="tab" aria-selected="false">Raw Meats</button>
                </div>
                <h3 style={{ marginTop: 24 }}>Breadcrumb</h3>
                <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Raw Meats", href: "/#categories" }, { label: "British Beef Mince (10% Fat)" }]} />
                <h3 style={{ marginTop: 12 }}>Quantity stepper</h3>
                <InContextStepper />
                <h3 style={{ marginTop: 24 }}>Category tiles</h3>
                <div className={styles.row}>
                  <a href="#in-context" className="cat" style={{ width: 110 }}><span aria-hidden="true">🍎</span><span>Fruits &amp; Vegetables</span></a>
                  <a href="#in-context" className="cat is-active" style={{ width: 110 }}><span aria-hidden="true">🥖</span><span>Breads &amp; Sweets</span></a>
                </div>
              </div>

              <div className={`${styles.contextCell} ${styles.onSurface}`}>
                <h3>Product card</h3>
                <div style={{ maxWidth: 240 }}><ProductCard p={sampleProduct} /></div>
              </div>

              <div className={styles.contextCell}>
                <h3>Promo card</h3>
                <aside className="promo">
                  <h3>15% OFF</h3>
                  <p>For new member sign up<br />at the first time</p>
                  <button type="button" className="btn-primary">Register Now</button>
                </aside>
                <h3 style={{ marginTop: 24 }}>Toast</h3>
                <div className="toast show" style={{ position: "static", transform: "none", display: "inline-block" }}>1 × Whole Milk Fresh 2L added to cart</div>
              </div>

            </div>
          </section>

          {/* ---------- Page patterns ---------- */}
          <section id="pages" className={styles.section}>
            <SectionHead index="09" title="Page Patterns" />
            <p className={styles.prose}>Whole pages assembled only from the components above. Each one is a live route in the storefront.</p>
            {pagePatterns.map((pt) => (
              <div key={pt.title} className={styles.pattern}>
                <div className={styles.patternHead}>
                  <h3>{pt.title}</h3>
                  {PATTERN_ROUTES[pt.title] ? <Link href={PATTERN_ROUTES[pt.title]} className="btn-outline">Open example page →</Link> : null}
                </div>
                <ul className={styles.bullets}>{bullets(pt.text).map((b, i) => <li key={i}><Md text={b} /></li>)}</ul>
              </div>
            ))}
          </section>

          {/* ---------- Do's & Don'ts ---------- */}
          <section id="guidelines" className={styles.section}>
            <SectionHead index="10" title="Do's and Don'ts" />
            <div className={styles.twoCol}>
              <div className={`${styles.rule} ${styles.do}`}>
                <h3>✓ Do</h3>
                <ul>{bullets(subsection(guidelines, "Do")).map((b, i) => <li key={i}><Md text={b} /></li>)}</ul>
              </div>
              <div className={`${styles.rule} ${styles.dont}`}>
                <h3>✕ Don&apos;t</h3>
                <ul>{bullets(subsection(guidelines, "Don't")).map((b, i) => <li key={i}><Md text={b} /></li>)}</ul>
              </div>
            </div>
          </section>

          {/* ---------- Responsive ---------- */}
          <section id="responsive" className={styles.section}>
            <SectionHead index="11" title="Responsive Behavior" />
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr>{breakpoints[0]?.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {breakpoints.slice(1).map((row) => (
                    <tr key={row[0]}>{row.map((c, i) => <td key={i}><Md text={c} /></td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.twoCol}>
              <div>
                <h3>Touch Targets</h3>
                <p className={styles.prose}><Md text={subsection(responsive, "Touch Targets").trim()} /></p>
              </div>
              <div>
                <h3>Collapsing Strategy</h3>
                <p className={styles.prose}><Md text={subsection(responsive, "Collapsing Strategy").trim()} /></p>
              </div>
            </div>
          </section>

          {/* ---------- Agent prompts ---------- */}
          <section id="prompts" className={styles.section}>
            <SectionHead index="12" title="Agent Prompt Guide" />
            <h3>Quick Color Reference</h3>
            <ul className={styles.bullets}>
              {bullets(subsection(prompts, "Quick Color Reference")).map((b, i) => <li key={i}><Md text={b} /></li>)}
            </ul>
            <h3>Example Prompts</h3>
            <div className={styles.prompts}>
              {bullets(subsection(prompts, "Example Prompts")).map((b, i) => {
                const text = b.replace(/^"|"$/g, "");
                return (
                  <div key={i} className={styles.prompt}>
                    <p>{text}</p>
                    <CopyButton value={text}>Copy prompt</CopyButton>
                  </div>
                );
              })}
            </div>
          </section>

          <footer className={styles.footer}>Generated from <code>DESIGN.md</code> · edit the file and this page updates.</footer>
        </main>
      </div>
    </StoreProvider>
  );
}

function SectionHead({ index, title }: { index: string; title: string }) {
  return (
    <div className={styles.sectionHead}>
      <span>{index}</span>
      <h2>{title}</h2>
    </div>
  );
}
