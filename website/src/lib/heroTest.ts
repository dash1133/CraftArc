// The hero headline test (Dash, 10 Dec 2026: "can we make the lead line and description such that we can do A/B
// testing"). Both versions are in the page (HERO.variants in copy.ts). Before the page paints, HERO_TEST_SCRIPT picks
// one for this visitor and sets it on <html> as data-hero, so the other version never flashes on screen (globals.css
// hides it). The pick is even across the versions (half and half until issue 036 added Dash's third version on
// 11 Dec 2026, a third each since), and it is kept in this browser, so a visitor always sees the same version.
// ?hero=bridge, ?hero=board or ?hero=develop in the address shows (and keeps) that version, for review and for
// campaign links.
// Without JavaScript, the first version shows. Every discovery call request records the version the visitor saw
// (leads.ts), and the version is pushed to window.dataLayer, ready for an analytics tool if Dash adds one.
import { HERO } from "@/content/copy";

export type HeroVariant = (typeof HERO.variants)[number]["id"];

const IDS = HERO.variants.map((v) => v.id);
const KEY = "craftarc_hero";

/** Runs in <head> on the live site and first thing in the preview. Plain ES5, so it runs before anything else loads. */
export const HERO_TEST_SCRIPT = `(function(){var ids=${JSON.stringify(IDS)},k=${JSON.stringify(KEY)},v=null;` +
  `try{v=new URLSearchParams(location.search).get("hero")}catch(e){}` +
  `if(ids.indexOf(v)<0){try{v=localStorage.getItem(k)}catch(e){}}` +
  `if(ids.indexOf(v)<0)v=ids[Math.floor(Math.random()*ids.length)];` +
  `try{localStorage.setItem(k,v)}catch(e){}` +
  `document.documentElement.setAttribute("data-hero",v)})();`;

/** The version this visitor sees (the first one when the script did not run). */
export function heroVariant(): HeroVariant {
  const v = typeof document === "undefined" ? null : document.documentElement.getAttribute("data-hero");
  return (IDS as string[]).includes(v ?? "") ? (v as HeroVariant) : IDS[0];
}
