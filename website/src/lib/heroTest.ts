// The dynamic hero. It started as the hero headline test (Dash, 10 Dec 2026: "can we make the lead line and
// description such that we can do A/B testing"). All versions are in the page (HERO.variants in copy.ts). Before the
// page paints, HERO_TEST_SCRIPT picks one and sets it on <html> as data-hero, so no other version flashes on screen
// (globals.css hides them).
// Issue 038 (Dash, 11 Dec 2026: "We need to keep the content fresh", "yes build it"): the hero changes from visit to
// visit. A visitor's first visit gets a version at random, so every version gets an even share of first visits. Each
// later visit shows the next version in turn, so a visitor who comes back sees every headline. Within a visit the
// version stays the same, through reloads too. A visit ends after 30 minutes away (the usual definition of a visit):
// the time counts from the last page load or from when the visitor last left the tab (touchHeroVisit).
// ?hero=bridge, ?hero=board or ?hero=develop in the address shows that version for the visit, for review and for
// campaign links, and the turn continues from it on the next visit.
// Without JavaScript, the first version shows. Every discovery call request records the version on screen at the
// click, its words, the visit number and the versions of earlier visits (leads.ts), and each page view pushes the
// version to window.dataLayer, ready for an analytics tool if Dash adds one.
import { HERO } from "@/content/copy";

export type HeroVariant = (typeof HERO.variants)[number]["id"];

const IDS = HERO.variants.map((v) => v.id);
const KEY = "craftarc_hero";
/** A visit ends after this long away. */
export const VISIT_GAP_MS = 30 * 60 * 1000;
/** Earlier visits kept in the browser, newest last. */
const HISTORY = 12;

/** Runs in <head> on the live site and first thing in the preview. Plain ES5, so it runs before anything else loads.
 *  Stored in the browser as {v: this visit's version, at: last activity, h: one version per visit, n: visits}. Until
 *  issue 038 the stored value was a version id alone: it reads as a visit long ago, so that visitor moves on to the
 *  next version. */
export const HERO_TEST_SCRIPT = `(function(){var ids=${JSON.stringify(IDS)},k=${JSON.stringify(KEY)},gap=${VISIT_GAP_MS},` +
  `max=${HISTORY},now=new Date().getTime(),q=null,raw=null,s=null,v,i;` +
  `try{q=new URLSearchParams(location.search).get("hero")}catch(e){}` +
  `try{raw=localStorage.getItem(k)}catch(e){}` +
  `try{if(raw&&raw.charAt(0)==="{")s=JSON.parse(raw)}catch(e){}` +
  `if(!s&&ids.indexOf(raw)>=0)s={v:raw,at:0,h:[raw],n:1};` +
  `if(!s||typeof s!=="object")s={};` +
  `var prev=ids.indexOf(s.v)>=0?s.v:null,h=[],n=s.n>0?Math.floor(s.n):0;` +
  `if(s.h&&s.h.length)for(i=0;i<s.h.length;i++)if(ids.indexOf(s.h[i])>=0)h.push(s.h[i]);` +
  `var same=!!prev&&now-(+s.at||0)<gap&&now>=(+s.at||0);` +
  `if(ids.indexOf(q)>=0)v=q;else if(same)v=prev;` +
  `else if(prev)v=ids[(ids.indexOf(prev)+1)%ids.length];` +
  `else v=ids[Math.floor(Math.random()*ids.length)];` +
  `if(same&&h.length)h[h.length-1]=v;else{h.push(v);n++}` +
  `if(n<h.length)n=h.length;if(h.length>max)h=h.slice(h.length-max);` +
  `try{localStorage.setItem(k,JSON.stringify({v:v,at:now,h:h,n:n}))}catch(e){}` +
  `var d=document.documentElement;d.setAttribute("data-hero",v);` +
  `d.setAttribute("data-hero-visit",String(n));d.setAttribute("data-hero-before",h.slice(0,-1).join(" "))})();`;

const isVariant = (v: string | null | undefined): v is HeroVariant => (IDS as string[]).includes(v ?? "");

/** The version on screen now (the first one when the script did not run). */
export function heroVariant(): HeroVariant {
  const v = typeof document === "undefined" ? null : document.documentElement.getAttribute("data-hero");
  return isVariant(v) ? v : IDS[0];
}

/** This visitor's visit number in this browser (1 on the first visit, and when the script did not run). */
export function heroVisit(): number {
  const n = typeof document === "undefined" ? NaN : Number(document.documentElement.getAttribute("data-hero-visit"));
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

/** The versions shown on this visitor's earlier visits, oldest first (at most the last 11). */
export function heroEarlier(): HeroVariant[] {
  const s = typeof document === "undefined" ? "" : document.documentElement.getAttribute("data-hero-before") ?? "";
  return s.split(" ").filter(isVariant);
}

/** A version's headline, in its exact words. */
export function heroHeadline(id: HeroVariant): string {
  return HERO.variants.find((v) => v.id === id)?.headline ?? "";
}

/** Marks this visit as still going, so the 30 minutes count from when the visitor last left the tab. */
export function touchHeroVisit() {
  try {
    const s = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (s && typeof s === "object" && isVariant(s.v)) window.localStorage.setItem(KEY, JSON.stringify({ ...s, at: Date.now() }));
  } catch {
    /* storage blocked: the visit simply ends 30 minutes after the last page load */
  }
}
