-- Seed sessions so every pricing mode can be tested immediately.
-- Times are UTC; the pages render them in Europe/London.

INSERT OR IGNORE INTO workshops
	(id, slug, title, summary, description, venue_name, venue_address, city, starts_at, ends_at, capacity, pricing_mode, price_gbp, min_contribution_gbp, suggested_contribution_gbp, is_published, created_at)
VALUES
	(
		'wks_inverness_hands_on',
		'foundation-artificial-intelligence-inverness',
		'Foundation Artificial Intelligence: Hands-On Local Session',
		'A full day in Inverness working through the flagship course with a tutor in the room.',
		'Bring a laptop or use one of ours and spend the day on the Foundation Artificial Intelligence course with a tutor beside you. We work through the four modules together, stop for the questions that only come up in person, and finish with a scam-spotting exercise using real messages. Tea, coffee and lunch are included. The room is step-free and quiet breaks are built into the day.',
		'Eden Court Theatre',
		'Bishops Road, Inverness IV3 5SA',
		'Inverness',
		'2027-02-20T10:00:00Z',
		'2027-02-20T16:00:00Z',
		24,
		'fixed',
		6500,
		NULL,
		NULL,
		1,
		'2026-12-12T09:00:00.000Z'
	),
	(
		'wks_inverness_dropin',
		'everyday-ai-scam-safety-inverness',
		'Everyday AI and Scam Safety: Drop-In Workshop',
		'An afternoon of short, practical sessions in Inverness. Pay what you can.',
		'A relaxed afternoon for anyone who wants a plain-English look at AI and the scams that now use it. Come for one session or stay for all three. Bring a phone or a laptop if you have one, and bring a suspicious message if you would like a second opinion. No prior knowledge assumed, and nobody is put on the spot.',
		'Inverness Library',
		'Farraline Park, Inverness IV1 1NH',
		'Inverness',
		'2027-03-13T13:30:00Z',
		'2027-03-13T16:00:00Z',
		30,
		'pwyc',
		0,
		500,
		1500,
		1,
		'2026-12-12T09:10:00.000Z'
	),
	(
		'wks_elgin_families',
		'digital-safety-for-families-elgin',
		'Digital Safety for Families: Free Community Session',
		'A free Saturday morning session in Elgin for parents, carers and teenagers.',
		'A free two-hour session for families. We look at the messages and calls that target households, practise the three checks that catch most fakes, and agree a simple rule for sharing family photos and details. Teenagers are welcome and the examples are chosen to work for both adults and young people.',
		'Elgin Town Hall',
		'1 Trinity Place, Elgin IV30 1UL',
		'Elgin',
		'2027-04-17T10:00:00Z',
		'2027-04-17T12:00:00Z',
		40,
		'free',
		0,
		NULL,
		NULL,
		1,
		'2026-12-12T09:20:00.000Z'
	);
