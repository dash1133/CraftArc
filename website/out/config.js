/*
 * Site settings. Edit these before going live, then rebuild and commit website/out.
 *
 * leadEndpoint  Where the discovery call form sends each request, as a JSON POST.
 *               Works with a form service that forwards to dash@craftarc.ai
 *               (Formspree https://formspree.io/f/<id>, Web3Forms, FormSubmit),
 *               a Zapier or Make webhook, HubSpot via a webhook, or your own API.
 *               Leave empty to fall back to leadEmail.
 * leadEmail     Fallback: if there is no endpoint, the form opens the
 *               visitor's email app with the request filled in, addressed
 *               here. To receive requests without the visitor's email app,
 *               set leadEndpoint.
 * calendarUrl   The booking page for discovery calls (an https:// link, for
 *               example Calendly, HubSpot Meetings or Google Calendar booking).
 *               Requests with a timeline of 1–3 months, or the role Decide,
 *               get a button that opens it in a new tab. While it is empty,
 *               they get the same reply as everyone else: our team will get
 *               back to them within 24 hours.
 * personalEmailDomains  Accepted, but tagged as personal and scored lower.
 */
window.CRAFTARC_CONFIG = {
  leadEndpoint: "",
  leadEmail: "dash@craftarc.ai",
  calendarUrl: "",
  personalEmailDomains: [
    "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.uk", "hotmail.com", "hotmail.co.uk",
    "outlook.com", "live.com", "icloud.com", "me.com", "aol.com", "proton.me", "protonmail.com", "gmx.com"
  ]
};
