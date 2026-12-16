export interface GlossaryEntry {
	id: string;
	term: string;
	short: string;
	long: string;
}

export const SCAM_GLOSSARY: GlossaryEntry[] = [
	{ id: "deepfake", term: "Deepfake", short: "A photo, video or voice recording changed or generated to show something that did not happen.", long: "A deepfake uses AI to make a person appear to say or do something they did not. Video calls can be faked in real time. Seeing and hearing someone is no longer proof of identity; check through a channel you started yourself." },
	{ id: "voice-cloning", term: "Voice cloning", short: "Copying a person's voice with AI from a short sample of speech.", long: "A few seconds of audio from social media or voicemail can be enough to create a voice that sounds like a relative or colleague. A bad line or short sentence makes it harder to question. Use a family safe word and call the person back on a known number." },
	{ id: "spoofing", term: "Spoofing", short: "Making a message or call look like it comes from someone else.", long: "Caller ID, sender names or email addresses can be faked so the call or message looks like your bank, a courier or a friend. The number shown on screen is not proof." },
	{ id: "caller-id", term: "Caller ID", short: "The number or name your phone shows when someone calls.", long: "Caller ID can be spoofed by scammers. Even if it matches your bank's number, hang up and call the number on your card or dial Stop Scams UK on 159." },
	{ id: "quishing", term: "Quishing (QR-code phishing)", short: "A scam that uses a QR code to send you to a fake website.", long: "Criminals put fake QR stickers on parking meters, or send QR codes in letters and emails. Scanning can open a fake payment page that steals card details. Use the organisation's own app or official website instead." },
	{ id: "smishing", term: "Smishing", short: "Phishing sent by text message.", long: "A scam text pretends to be from a courier, bank, tax office or parking authority. It asks you to tap a link or call a number. Forward scam texts to 7726." },
	{ id: "vishing", term: "Vishing", short: "Phishing by phone call.", long: "A scam phone call, sometimes with a cloned voice or spoofed caller ID. They create urgency and ask for money, codes or remote access. Hang up and call back on a trusted number." },
	{ id: "passkey", term: "Passkey", short: "A sign-in method that uses your device's face, fingerprint or PIN instead of a password.", long: "Passkeys are more resistant to phishing than passwords because they are tied to the real website's address. Turn them on for email and banking where you can." },
	{ id: "two-step-verification", term: "Two-step verification (2SV)", short: "A second check after your password, such as a code or approval prompt.", long: "Also called two-factor authentication (2FA). Even if someone has your password, they need the second check. Never share a code or approve a prompt you did not start." },
	{ id: "app-fraud", term: "APP fraud", short: "Authorised push payment fraud: you are tricked into sending money yourself.", long: "The payment is real and you approved it, but you were deceived. Since 7 October 2024, UK banks must generally reimburse APP fraud victims within 5 business days, with a £85,000 cap and a £100 excess." },
	{ id: "chargeback", term: "Chargeback", short: "A way your bank may get a card payment back from the seller's bank.", long: "Chargeback can help with debit card purchases and some credit card problems. It is not a legal right in the same way as Section 75. Contact your bank quickly." },
	{ id: "section-75", term: "Section 75", short: "A legal right making the credit provider jointly responsible for some purchases.", long: "For credit card purchases costing £100 to £30,000, the credit card company is jointly liable if something goes wrong. Contact your card provider as well as the seller." },
	{ id: "money-mule", term: "Money mule", short: "Someone who lets criminals move stolen money through their bank account or address.", long: "You can be recruited as a money mule without realising. If someone asks you to receive money or parcels and pass them on, say no. Using your account for criminal money can freeze your bank account." },
	{ id: "safe-word", term: "Safe word", short: "A secret phrase a family agrees to use when checking if a caller is really who they say.", long: "Agree a safe word in person, never share it by text or social media, and never use a pet's name posted publicly. If a caller cannot give it, end the call and ring the person back on their usual number." },
	{ id: "sextortion", term: "Sextortion", short: "Blackmail that threatens to share intimate images or information unless you pay or comply.", long: "Sextortion is a crime, not something to feel ashamed of. Do not pay or send more images. Keep evidence, report it, and tell someone you trust. Under-18s can use IWF Report Remove; adults can use StopNCII.org." },
	{ id: "out-of-band-verification", term: "Out-of-band verification", short: "Checking a message using a different contact route that you started yourself.", long: "Do not use the number, link or reply address from the message. Hang up, wait for the dialling tone or use a different device, then call the number on your bank card, statement or official website." },
];

export function getGlossaryTerm(id: string): GlossaryEntry | undefined {
	return SCAM_GLOSSARY.find((entry) => entry.id === id);
}
