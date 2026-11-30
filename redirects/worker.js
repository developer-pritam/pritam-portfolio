// Sends every request on an attached hostname to the same path on https://developerpritam.in (permanent redirect).
// Attached today: www.developerpritam.in. Never attach product subdomains (portbar., peekdock., reelstudio. …):
// they keep serving their own sites.
export default {
  fetch(request) {
    const url = new URL(request.url);
    return Response.redirect(`https://developerpritam.in${url.pathname}${url.search}`, 301);
  },
};
