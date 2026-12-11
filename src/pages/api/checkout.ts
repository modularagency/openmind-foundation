import type { APIRoute } from "astro";
import {
	createCheckoutSession,
	mergeEnv,
	resolvePaidTier,
} from "../../lib/payments";
import { workerBindings } from "../../lib/worker-env";
import { publicOrigin } from "../../lib/site";

export const prerender = false;

/**
 * Creates a Stripe-hosted Checkout Session (or redirects to a Payment Link).
 * The browser posts only a tier id; prices come from the server config.
 */
export const POST: APIRoute = async ({ request }) => {
	const origin = publicOrigin(
		new URL(request.url).origin,
		import.meta.env.DEV,
	);
	const back = (query: string) =>
		Response.redirect(`${origin}/book?${query}`, 303);

	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return back("error=1");
	}

	const tierId = String(form.get("tier") ?? "");
	const env = mergeEnv(workerBindings);
	const tier = resolvePaidTier(tierId, env);

	if (!tier) return back("unavailable=1");
	if (tier.paymentLink) return Response.redirect(tier.paymentLink, 303);

	if (!env.STRIPE_SECRET_KEY) return back("unavailable=1");

	try {
		const url = await createCheckoutSession(tier, {
			origin,
			secretKey: env.STRIPE_SECRET_KEY,
		});
		return Response.redirect(url, 303);
	} catch (error) {
		console.error("[payments] checkout session failed", error);
		return back("error=1");
	}
};
