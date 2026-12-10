/**
 * POST /api/appointment
 * ---------------------------------------------------------------------------
 * Receives the appointment request form and emails it to the office.
 *
 * Called from worker/index.js. It deploys with the site, so there is no
 * separate server to run.
 *
 * Email is sent with Cloudflare Email Service through the EMAIL binding set up
 * in wrangler.jsonc. No API key is needed. Two things must be done once in the
 * Cloudflare dashboard (step by step in the README under "Appointment form"):
 *
 *   1. Onboard welbornorthopedics.com under Email Service > Email Sending, so
 *      the site may send from website@welbornorthopedics.com.
 *   2. Add the office inbox under Email Service > Email Routing > Destination
 *      Addresses and click the link in the verification email.
 *
 * Requests are delivered to `appointmentInbox` in src/data/site.js. Change the
 * address there; nothing in this file needs editing.
 *
 * Optional environment variables:
 *   NOTIFY_EMAIL   overrides `appointmentInbox`
 *   MAIL_FROM      the "from" address. Defaults to
 *                  website@welbornorthopedics.com
 *
 * If sending fails for any reason, the visitor is told plainly and asked to
 * call the office. It never pretends to have delivered a message it did not
 * deliver.
 * ---------------------------------------------------------------------------
 */

import { appointmentInbox } from '../src/data/site.js';

const FIELDS = [
  ['firstName', 'First name', 80],
  ['lastName', 'Last name', 80],
  ['phone', 'Phone', 40],
  ['email', 'Email', 160],
  ['contactMethod', 'Preferred contact', 40],
  ['location', 'Preferred office', 80],
  ['reason', 'Reason for visit', 120],
  ['patientType', 'New or returning', 40],
  ['message', 'Message', 1000],
];

const REQUIRED = ['firstName', 'lastName', 'phone', 'email', 'contactMethod'];

const PHONE = '(510) 724-4600';
const PHONE_HREF = '+15107244600';

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
  );

const wantsJson = (request) =>
  (request.headers.get('accept') || '').includes('application/json');

/** JSON for the fetch-based submit, a plain HTML page for no-JavaScript posts. */
function respond(request, status, message, { ok = status < 400 } = {}) {
  if (wantsJson(request)) {
    return new Response(JSON.stringify({ ok, message }), {
      status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${ok ? 'Request sent' : 'Request not sent'} — Welborn Orthopedics</title>
<style>
  :root { color-scheme: light }
  body { margin:0; min-height:100vh; display:grid; place-items:center; padding:2rem;
         background:#fbfaf8; color:#3d4954; line-height:1.7;
         font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif }
  .box { max-width:34rem; background:#fff; border:1px solid #e5e0d8; border-radius:14px; padding:2.5rem }
  h1 { margin:0 0 1rem; font-size:1.6rem; line-height:1.2; letter-spacing:-.02em; color:#14191f }
  p { margin:0 0 1rem }
  a.back { display:inline-block; margin-top:1rem; padding:.85rem 1.5rem; background:#33566b;
           color:#fff; border-radius:999px; text-decoration:none; font-weight:600; font-size:.95rem }
  a { color:#33566b }
</style>
</head>
<body>
  <main class="box">
    <h1>${ok ? 'Thank you — your request has been sent.' : 'Your request could not be sent.'}</h1>
    <p>${escapeHtml(message)}</p>
    ${ok ? '' : `<p>Please call the office at <a href="tel:${PHONE_HREF}">${PHONE}</a> and we will be glad to help.</p>`}
    <a class="back" href="/contact">Back to the contact page</a>
  </main>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
}

async function onPost(request, env) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 400, 'The form could not be read. Please try again.');
  }

  // Spam trap: a real person never fills in a field they cannot see.
  if ((form.get('hp_check') || '').toString().trim() !== '') {
    console.warn('Appointment form: spam trap filled in, request not emailed');
    return respond(request, 200, 'Thank you — your request has been sent.');
  }

  const data = {};
  for (const [name, , max] of FIELDS) {
    data[name] = (form.get(name) || '').toString().trim().slice(0, max);
  }

  const missing = REQUIRED.filter((name) => !data[name]);
  if (missing.length > 0) {
    return respond(request, 400, 'Please complete every required field and try again.');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
    return respond(request, 400, 'Please enter a valid email address.');
  }

  if ((form.get('acknowledged') || '').toString() !== 'yes') {
    return respond(
      request,
      400,
      'Please confirm you have read the note about what to send through this form.'
    );
  }

  const notify = (env.NOTIFY_EMAIL || appointmentInbox || '')
    .split(',')
    .map((address) => address.trim())
    .filter(Boolean);

  // Honest failure: if delivery is not configured, say so rather than
  // showing a confirmation for a message that went nowhere.
  if (!env.EMAIL || notify.length === 0) {
    console.error('Appointment form: EMAIL binding or inbox address is missing');
    return respond(
      request,
      503,
      `Online requests are not enabled yet, so this message was not delivered. Please call the office at ${PHONE}.`,
      { ok: false }
    );
  }

  const from = env.MAIL_FROM || 'website@welbornorthopedics.com';
  const name = `${data.firstName} ${data.lastName}`;

  const lines = FIELDS.filter(([key]) => data[key]).map(
    ([key, label]) => `${label}: ${data[key]}`
  );
  lines.push(`Submitted: ${new Date().toUTCString()}`);

  const text = `New appointment request from the website\n\n${lines.join('\n')}\n`;
  const html = `<h2 style="font:600 18px system-ui,sans-serif;color:#14191f">New appointment request</h2>
<table style="font:14px/1.6 system-ui,sans-serif;color:#3d4954;border-collapse:collapse">
${FIELDS.filter(([key]) => data[key])
  .map(
    ([key, label]) =>
      `<tr><td style="padding:6px 16px 6px 0;color:#5c6874;vertical-align:top">${label}</td><td style="padding:6px 0"><strong>${escapeHtml(
        data[key]
      )}</strong></td></tr>`
  )
  .join('\n')}
<tr><td style="padding:6px 16px 6px 0;color:#5c6874">Submitted</td><td style="padding:6px 0">${escapeHtml(
    new Date().toUTCString()
  )}</td></tr>
</table>`;

  try {
    const result = await env.EMAIL.send({
      from: { name: 'Welborn Orthopedics Website', email: from },
      to: notify,
      replyTo: data.email,
      subject: `Appointment request — ${name}`,
      text,
      html,
    });
    console.log('Appointment email sent', result?.messageId);
  } catch (error) {
    console.error('Appointment email failed', error?.code, error?.message);
    return respond(request, 502, 'Your request could not be delivered just now.', {
      ok: false,
    });
  }

  return respond(
    request,
    200,
    'Thank you — your request has been sent. The office will contact you during regular business hours.'
  );
}

/** Entry point, called from worker/index.js. Only POST sends anything. */
export async function handleAppointment(request, env) {
  if (request.method === 'POST') return onPost(request, env);
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { allow: 'POST, OPTIONS' } });
  }
  return new Response('Method Not Allowed', {
    status: 405,
    headers: { allow: 'POST, OPTIONS' },
  });
}
