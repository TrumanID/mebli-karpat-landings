import { offer } from '../src/data/offer.ts';

interface Env {
  ASSETS: { fetch(input: Request | string): Promise<Response> };
  /** Test knob: ISO time that replaces offer.endsAt (e.g. `wrangler pages dev --binding PROMO_ENDS_AT=2020-01-01T00:00:00Z`). */
  PROMO_ENDS_AT?: string;
}

/**
 * Cloudflare Pages Function for "/": the landing while the campaign runs, the "see you next year" page
 * (built at /closed/) after offer.endsAt. The switch happens by itself at that moment, with no redeploy.
 */
export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  const endsAt = Date.parse(env.PROMO_ENDS_AT ?? offer.endsAt);
  if (Date.now() <= endsAt) return env.ASSETS.fetch(request);
  const res = await env.ASSETS.fetch(new URL('/closed/', request.url).href);
  return new Response(res.body, { status: 200, headers: res.headers });
};
