/**
 * The Cloudflare Worker for welbornorthopedics.com.
 *
 * Almost everything on the site is a plain page built by Astro and served
 * straight from dist/. The only exception is the appointment form, which posts
 * to /api/appointment and is handled in ./appointment.js.
 *
 * wrangler.jsonc sends only /api/* requests here, so this file never slows
 * down ordinary page loads.
 */

import { handleAppointment } from './appointment.js';

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/appointment') {
      return handleAppointment(request, env, ctx);
    }

    // Anything else under /api/ falls through to the normal site (which shows
    // the 404 page).
    return env.ASSETS.fetch(request);
  },
};
