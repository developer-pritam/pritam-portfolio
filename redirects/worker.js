// Sends every request on an attached hostname to the same path on https://developerpritam.com (permanent redirect).
// Attached today: www.developerpritam.com. Later, when the old site is retired: developerpritam.in and
// www.developerpritam.in (add them to "routes" in wrangler.jsonc). Never attach product subdomains
// (portbar., peekdock., reelstudio. …): they keep serving their own sites.
export default {
  fetch(request) {
    const url = new URL(request.url);
    return Response.redirect(`https://developerpritam.com${url.pathname}${url.search}`, 301);
  },
};
