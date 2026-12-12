-- Seed directory. Region groups: UK, Ireland, North America, Asia-Pacific.

INSERT OR IGNORE INTO teaching_locations
	(id, slug, city, area, country, region_group, venue_name, venue_address, status, availability, languages, specialties, summary, sort_order)
VALUES
	('loc_inverness', 'inverness-highlands', 'Inverness', 'Scottish Highlands', 'United Kingdom', 'UK', 'Eden Court Theatre', 'Bishops Road, Inverness IV3 5SA', 'active', 'Booking spring and summer sessions', 'English, Gaelic', 'AI Basics, Online Safety, Families', 'The founding hub. Community sessions, family mornings and full-day courses, with step-free access and a quiet room.', 1),
	('loc_edinburgh', 'edinburgh-central-belt', 'Edinburgh', 'Central Belt', 'United Kingdom', 'UK', 'The Melting Pot', '5 Rose Street, Edinburgh EH2 2PR', 'active', 'Weekday workshops and evening meetups', 'English', 'AI Basics, Small Business Workshops', 'A central base for workplace workshops, evening meetups and small-team sessions.', 2),
	('loc_london', 'london', 'London', 'England', 'United Kingdom', 'UK', 'Somerset House', 'Strand, London WC2R 1LA', 'active', 'Monthly Saturday sessions', 'English', 'Online Safety, Teaching and Communities', 'Saturday sessions for Londoners, plus training days for teachers and community organisers.', 3),
	('loc_dublin', 'dublin', 'Dublin', 'Leinster', 'Ireland', 'Ireland', 'The Dock', '7 Hanover Quay, Dublin D02 XY76', 'upcoming', 'Opening in autumn 2027, register interest', 'English, Irish', 'AI Basics, Scam Awareness', 'Our first Irish hub, opening with beginner sessions and a scam-awareness clinic.', 4),
	('loc_toronto', 'toronto', 'Toronto', 'Ontario', 'Canada', 'North America', 'MaRS Discovery District', '101 College Street, Toronto ON M5G 1L7', 'active', 'Remote sessions now, in-person labs monthly', 'English, French', 'Small Business Workshops, AI Basics', 'A North American base for small businesses and community organisations, remote first.', 5),
	('loc_sydney', 'sydney', 'Sydney', 'New South Wales', 'Australia', 'Asia-Pacific', 'Fishburners', '11 York Street, Sydney NSW 2000', 'upcoming', 'Opening in 2027, expressions of interest open', 'English', 'Online Safety, Families', 'Our Asia-Pacific hub, starting with family digital safety and school partnerships.', 6);

INSERT OR IGNORE INTO educators
	(id, location_id, name, role, focus, email, languages, specialties, availability, sort_order)
VALUES
	('edu_fiona', 'loc_inverness', 'Fiona MacLeod', 'Lead educator, Highlands', 'AI basics and online safety for community groups', 'fiona@openmind.foundation', 'English, Gaelic', 'AI Basics, Online Safety, Families', 'Taking bookings for spring', 1),
	('edu_calum', 'loc_inverness', 'Calum Grant', 'Community workshop lead', 'Scam awareness and family digital safety', 'calum@openmind.foundation', 'English', 'Online Safety, Families, Scam Awareness', 'Available on Thursdays', 2),
	('edu_priya', 'loc_edinburgh', 'Priya Raman', 'Educator, Central Belt', 'Small business workshops and workplace AI', 'priya@openmind.foundation', 'English, Tamil', 'Small Business Workshops, AI Basics', 'Booking weekday sessions', 3),
	('edu_ade', 'loc_london', 'Ade Okafor', 'Educator, London', 'Online safety and teaching communities', 'ade@openmind.foundation', 'English, Yoruba', 'Online Safety, Teaching and Communities', 'Available from February', 4),
	('edu_niamh', 'loc_dublin', 'Niamh Byrne', 'Founding educator, Dublin', 'Plain-English AI basics for beginners', 'niamh@openmind.foundation', 'English, Irish', 'AI Basics, Scam Awareness', 'Opening soon, taking interest', 5),
	('edu_maya', 'loc_toronto', 'Maya Chen', 'Educator, Toronto', 'AI for small teams and community organisations', 'maya@openmind.foundation', 'English, French', 'Small Business Workshops, AI Basics', 'Remote now, in person monthly', 6),
	('edu_jack', 'loc_sydney', 'Jack Wills', 'Educator, Sydney', 'Digital safety for families and schools', 'jack@openmind.foundation', 'English', 'Online Safety, Families, Teaching and Communities', 'Opening soon, taking interest', 7);
