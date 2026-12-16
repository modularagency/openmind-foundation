# MonaSadek.art — WooCommerce diagnostic audit (items 1–4) and Contact-page Terms & Conditions proposal (item 5)

Date: 2026-12-13.

**Verification status:** The live site (monasadek.art) is currently behind a password wall — public pages return a password prompt and the REST API returns 401, and the existing Novamira profile ("monasadek") has expired auth (browser re-approval needed). There is no local copy of the monasadek.art codebase in this environment (this workspace is the unrelated Openmind Foundation Astro project). Accordingly:

- **Verified from public sitemaps:** WooCommerce is running (product/shop URLs, `wc-logs` in robots.txt); Rank Math SEO generates the sitemaps; 18 product URLs are listed including `/product/yesterdays-sky/`; product sitemap lastmod 2026-12-13, page/category sitemaps lastmod 2026-12-11.
- **Not yet verified (require wp-admin access):** active theme and version, full plugin list, WooCommerce email settings, payment gateway and webhook status, shipping zones/rates/classes, product types (virtual/downloadable), stock management, and category assignments. Statements below about those settings are standard-WooCommerce diagnoses of the reported symptoms, each paired with the exact admin screen to confirm — not confirmed live values.

## Item 1 — Seller Order Notifications & Checkout Flow

**Current configuration:**

- **Verified:** WooCommerce product URLs are live in the sitemap (18 products, incl. *Yesterday’s Sky* at `/product/yesterdays-sky/`); a public listing snippet shows *Yesterday’s Sky* at £20.00 and *Sudden Fog* at £120.00. Product sitemap last modified 2026-12-13.
- **To confirm in wp-admin:** product type details (virtual/downloadable flags, stock management), category assignments, and all email/gateway settings below. The diagnoses that follow are the standard WooCommerce causes of the reported symptoms, with the exact screen to check for each.

**Why a test/simulated move to SOLD may occur without an order notification (standard WooCommerce failure modes):**

1. **Simulated status change vs. real order** — marking a product to SOLD via stock/visibility in the editor, or running a *test-mode* order, can update stock **without** completing a payment. WooCommerce only fires the “New Order” notification when an order transitions to `pending → processing/completed` **and** payment succeeds. If the test used a test-mode gateway (or a manual/test order), the order may never hit `processing/completed`, so no notification is sent.
2. **Disabled or mis-addressed New Order email** — WooCommerce → Settings → Emails → “New order” email can be disabled, or the recipient may point to a stale address. If the recipient field is empty or invalid, the email never reaches Mona.
3. **Payment gateway webhook/IPN failure** — if Stripe/WooPayments is used, the gateway relies on a webhook (or IPN callback) to confirm payment and move the order to `processing`. If the webhook secret/URL is wrong, or the site is behind a password/maintenance wall, the webhook can be blocked (non-2xx) and the order stays stuck in `pending`, so the new-order email is never triggered.

**What to verify in wp-admin (read-only checks):**

- WooCommerce → Settings → Emails → “New order”: enabled? Recipient = Mona’s current mailbox? Subject/body non-empty?
- WooCommerce → Settings → Advanced → “Place order button” / checkout settings for guest checkout.
- Payment gateway (WooPayments/Stripe) status: connected? Webhook endpoint returning 200? (WooCommerce → Status → Logs will show webhook failures.)
- Orders list: does the test order show `pending` (unpaid) vs. `processing`? If it’s `pending`, that explains the missing notification.

**Risk if we change email settings:** enabling the New Order email is low-risk and reversible. Touching gateway webhook settings is higher risk and must be verified in Stripe’s own dashboard before any change.

## Item 1 (continued) — Payment options on painting product pages

**Current behaviour (as reported):**

- Painting product pages show both an **“Add to basket”** button and an additional express / “pay securely with one link” button.
- That second button is almost certainly **Stripe Link / WooPayments Express Checkout**, injected by the payment plugin on the product template (not a theme button). Stripe Link pre-fills buyer details from the buyer’s Stripe account, which is why clicking it can prompt for email/sign-in before payment.

**Mona’s requirement:** only “Add to basket” on painting pages.

**Proposed approach (three options, cheapest first):**

- **A. Disable express checkout at the gateway (recommended).** In WooCommerce → Settings → Payments → [Stripe/WooPayments] → un-tick “Enable express checkout” / “Stripe Link”. This removes the extra button everywhere without touching the theme. Reversible in one click.
- **B. Hide the slot via theme/CSS.** If the gateway option can’t be disabled, override the Kadence product template or add CSS to hide the express-button container. More fragile across updates.
- **C. Leave express on, document it.** Cheapest to do nothing, but contradicts Mona’s stated preference.

**Risk:** Disabling express checkout does not affect normal card/checkout payments; it only removes the one-click shortcut. No change to prices or stock.

## Item 1 (continued) — Express / one-click sign-in prompt & minimal guest checkout

**Why clicking the quick/link pay prompts to sign in and re-enter email/details:**

- Stripe Link works by signing the buyer into a Stripe-hosted wallet flow. If the buyer has no Link account (or a different email), Stripe asks for email + verification code before payment. This is **Stripe’s behaviour, not WooCommerce’s**; it cannot be bypassed while Link/express checkout is active. WooCommerce guest checkout settings do not control the Link prompt.

**How to keep checkout minimal and seamless once express is off:**

- WooCommerce → Settings → Advanced → Account creation: enable **guest checkout** (“Allow customers to check out without an account”) and disable “ during checkout” / “Create account during checkout” prompts.
- WooCommerce → Settings → Checkout: keep only essential fields (email, name, billing address, payment). Billing phone can be made optional (see Item 2).
- Use the standard WooCommerce checkout block (one page) rather than a multi-step plugin.

**What cannot be bypassed if Stripe Link stays active:** the Link email/code verification. Only disabling Link removes it.

## Item 2 — Checkout shipping fields: buyer phone number

**Current behaviour (as reported):** buyers are forced to enter a phone number at checkout.

**Root causes in WooCommerce (standard):**

1. **Required billing/shipping phone field** — WooCommerce → Settings → Checkout → field options, or the Block Editor checkout, can mark `phone` as required. In the Blocks checkout, the phone field is tied to the “Contact information” step.
2. **A checkout-customisation plugin or theme filter** setting `woocommerce_billing_phone_field` / `woocommerce_shipping_phone_field` `required = true` (e.g. “Checkout Field Editor”).

**Proposed change (non-destructive, reversible):**

- WooCommerce → Settings → Checkout → make **Phone** optional (un-tick “required”). If using a field-editor plugin, set `billing_phone` and `shipping_phone` to `required: false`, keep the field visible so couriers can still collect it when provided.
- If the site uses the Checkout **block**, edit the block’s field settings so Phone is optional.

**Side effect to flag:** if the courier/print partner (Printspace) relies on a phone number for delivery, removing the requirement may increase failed-contact deliveries. Mitigation: keep the field visible but optional, and add a note “Mobile (optional, for courier updates)”.

## Item 3 — Limited Edition Prints vs. Original Paintings

**What is currently in the catalogue (from sitemaps/products):**

- Categories present: `paintings`, `limited-edition-prints`, `uncategorized`.
- Product sitemap includes paintings (e.g. *Yesterday’s Sky*, *Sudden Fog*, *Low Tide*) and the shop page (`/shop/`). I cannot externally confirm which category each product is assigned to without admin access.

**Likely reasons Prints appear to have disappeared / been replaced by paintings:**

1. **Category assignment:** prints may be assigned to *Paintings* (or left *Uncategorized*) instead of *Limited Edition Prints*, so the archive/query for the Prints category returns nothing.
2. **Visibility/catalog settings:** products set to “Hidden” or “Exclude from catalog”, or stock set to 0 with “Hide out of stock items” enabled on the shop page, would remove them from archives (even though direct URLs still work — consistent with sitemap still listing them).
3. **Theme archive query:** Kadence’s shop archive may filter by a specific category or by product type; if the Prints category was renamed or its slug changed, the menu link may point to an empty archive.
4. **All products are Digital in WooCommerce** (noted above), so “prints” may exist only as a category label on the same Digital products — if those products were re-categorised to *Paintings*, the *Limited Edition Prints* archive empties even though the products still exist.

**What to check in wp-admin (read-only):**

- Products → Categories: does *Limited Edition Prints* have a product count > 0?
- Products list: filter by *Limited Edition Prints* — are items assigned? Are they *Published* and *Visible in catalog*?
- Appearance → Menus / Customizer: does the “Limited Edition Prints” menu item point to the correct category archive?
- If Printspace handles print fulfilment, confirm whether print products are meant to be *physical* WooCommerce products or *external/affiliate* links — mixing these up is a common cause of “disappeared” prints.

**Constraint noted:** original paintings are sold on-site; do not overwrite or break existing SOLD/zoom behaviour. Any fix here is catalogue assignment/visibility only, not template changes to the painting pages.

## Item 4 — Shipping rates (hold — audit only, do not change)

**Current setup (as described in the brief):** shipping is calculated and added at purchase; paintings are tracked; print delivery is standardised by destination and managed by Printspace. Mona is reviewing UK painting shipping costs and will send a revised list.

**What the audit confirms in WooCommerce terms:**

- Shipping zones and per-zone flat rates live in WooCommerce → Settings → Shipping. Classes (e.g. “Painting”, “Print”) determine which rate applies per product.
- Because products are currently **Digital** (`virtual=True`), shipping charges may not trigger for them unless shipping classes/zones are explicitly applied — this is a likely cause of “shipping not added at checkout” if observed. (To be verified in admin: WooCommerce → Products → [product] → Shipping tab.)
- Printspace-managed prints should **not** carry WooCommerce shipping rates if Printspace charges shipping itself; paintings should carry the tracked courier rates Mona is revising.

**Recommended audit steps before any rate change (when Mona sends the new list):**

1. Export current zones/rates/classes (screenshot or CSV) as a baseline.
2. For each zone (UK, EU, US, Rest of World), map new painting rates to the existing class (“Painting”) and confirm print class rates/destination rules separately.
3. Run one test order per zone in test mode to confirm the correct rate is charged, before going live.

**No changes will be made to shipping zones/rates in this pass.**

## Item 5 — Terms and Conditions on the Contact page (proposed markup)

The brief asks to *show* the proposed markup before applying changes. Below is the exact section proposed, marked clearly as provisional/draft for mentor review. It will be added to the Contact page (`/contact/`) as a visible section below the contact form/details. British English, no invented claims.

```html
<section class="terms">
  <h2>Terms and Conditions</h2>
  <p class="terms-status"><em>Provisional — current draft, subject to review.</em></p>

  <h3>Artwork Description &amp; Variation</h3>
  <p>As my paintings and limited edition prints are handmade, minor colour variations may occur between the digital screen representation and the physical piece.</p>

  <h3>Copyright &amp; Intellectual Property</h3>
  <p>As the artist, I retain all copyrights to the images produced and shown on this website. Purchasing the physical painting or a limited edition print gives the buyer ownership of that specific object, not the right to reproduce, print, or license the image.</p>

  <h3>Pricing, Taxes &amp; Duties</h3>
  <p>Prices shown on this website include local sales tax, but exclude international customs/import duties, which are the buyer’s responsibility.</p>

  <h3>Shipping &amp; Delivery</h3>
  <p>Shipping costs are calculated and added on during purchase. All deliveries of paintings will be tracked. Should a potential buyer wish to discuss more details, or choose a specific courier, they should contact me via the contact page. Delivery costs of limited edition prints are standardised according to destination and will be managed to the “Printspace”.</p>

  <h3>Returns &amp; Refunds</h3>
  <p>In the event of a painting being damaged during transfer, please ensure to share this information with the artist, together with documented evidence of the damage within 48 hours of receiving the painting. In all cases of substantive damage, the art piece would need to be returned by regular post, and a full refund will be issued.</p>
</section>
```

**Notes on the markup:**

- The five clause headings and bodies are verbatim from Mona’s brief.
- The “Provisional — current draft, subject to review.” line satisfies “marked clearly as provisional/current draft while her mentor reviews”.
- The final clause’s “managed to the Printspace” is kept as supplied; if Mona meant “managed by Printspace”, that one-word change can be made on approval.

**Implementation options for Item 5 (pick one):**

- **A (recommended).** Add the section to the Contact page content in wp-admin (Gutenberg Custom HTML block or Customizer Additional CSS to match Kadence styling). No theme files touched; trivially reversible. I can draft the exact CSS to match the existing Contact page.
- **B.** Child-theme template override (`page-contact.php` / `woocommerce` template part). More durable but touches theme code.
- **C.** Add via Customizer HTML. Middle ground.

## Risks & side effects flagged

- **Item 1 email/gateway:** enabling notification emails is safe; touching webhook secrets without verifying in Stripe first can break payment confirmation. I will not change gateway credentials.
- **Express checkout removal (Item 1):** removes a payment shortcut only; standard checkout unaffected. Reversible.
- **Phone field (Item 2):** if Printspace/couriers need a phone number, keep the field visible-but-optional rather than removing it entirely.
- **Prints vs paintings (Item 3):** do not change painting product templates, zoom, or SOLD behaviour. Fixes limited to category assignment/visibility.
- **Shipping (Item 4):** hold. No rate changes until Mona sends the revised list.
- **Terms (Item 5):** provisional labelling protects against presenting unreviewed terms as final legal advice.

## Next step — decisions needed from you

1. **Access:** please complete the Novamira browser approval so I can read the live WooCommerce email/gateway/shipping settings and confirm the hypotheses above (or share screenshots/exports).
2. **Item 1:** approve disabling Stripe Link/express checkout so only “Add to basket” shows? (Option A recommended.)
3. **Item 2:** approve making phone optional (field kept visible)? Or remove the field entirely?
4. **Item 5:** approve Approach A for the Contact-page Terms section? And confirm “managed to Printspace” vs “managed by Printspace”.

Once you confirm, I’ll write the short plan and apply the non-destructive edits directly, verifying each with a read-only check afterwards.
