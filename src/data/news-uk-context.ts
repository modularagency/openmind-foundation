/**
 * Optional "What this means here" blocks for news stories whose impact or
 * rules differ in the UK. Keyed by news slug; any story not listed simply
 * renders without one.
 */
export const NEWS_UK_CONTEXT: Record<string, string[]> = {
	"maryland-ai-state-of-emergency": [
		"The US state emergency in Maryland is a state-level response to a cyber incident. The UK does not have an equivalent state governor who can declare the same kind of emergency, so the practical route here runs through the National Cyber Security Centre (NCSC), Ofcom for online safety duties, and local resilience forums for public services.",
		"For households and small organisations in the UK, the useful steps are the same: keep offline backups, turn on two-step verification, and report suspicious incidents to the NCSC's suspicious email reporting service or Police Scotland's cybercrime unit.",
	],
	"gemini-titanium-cyber-defence": [
		"Google's cyber-defence model is a supplier tool, not a UK regulator or a replacement for your own security controls. UK organisations still need to meet their duties under UK GDPR and the Data Protection Act 2018, and report serious incidents to the Information Commissioner's Office where required.",
		"If you run a small business or charity in Scotland, the NCSC's free small-business guidance and the Scottish Business Resilience Centre are the practical first stops before buying a new security product.",
	],
	"qwen4-35b-uncensored-ai-everyday-safety": [
		"Uncensored open-weight models can be run locally, which keeps prompts on your own device, but it does not make their output lawful or safe. In the UK, the Online Safety Act 2023 and general criminal law still apply to how tools are used, and workplace use usually falls under your employer's acceptable-use and data protection policies.",
		"Never paste personal, client or health information into a local model unless you have checked how it stores prompts and who else can access the device. For everyday learning, the free courses here stick to mainstream tools with clear privacy notes.",
	],
	"ai-lip-reading": [
		"In the UK, AI lip-reading is not an accredited substitute for a qualified lip-speaker, interpreter or hearing aid service. Access to Work, NHS audiology and local sensory impairment services remain the main routes to funded communication support at work, in education and in health settings.",
		"Treat viral demos with caution. If you are considering a tool for a workplace or classroom, ask about accuracy, data retention and human backup before relying on it for an important conversation.",
	],
	"ai-accessibility-tools": [
		"UK data protection law applies to accessibility tools just as it does to any other software. If a tool asks for medical information, workplace adjustments or customer details, check its privacy notice and whether it uses your input to train models.",
		"At work, reasonable adjustments under the Equality Act 2010 and support through Access to Work may help pay for assistive technology. The tool should support a person's existing support plan, not replace an assessment by a qualified professional.",
	],
	"voice-cloning-scams": [
		"UK banks and police will not ask you to move money to a 'safe account' or confirm a payment by reading a code aloud. If you get a call that sounds like a relative in trouble, hang up and call them back on a number you already have, or use a family safe word agreed in advance.",
		"If money has been sent, call your bank immediately on 159 or the number on your card. Report the scam to Action Fraud in England, Wales and Northern Ireland, or Police Scotland, and keep the messages and call times.",
	],
	"ai-at-work-boundaries": [
		"UK employers processing personal data through AI tools still need a lawful basis under UK GDPR and must follow the ICO's guidance on AI and data protection. That includes knowing where the data is processed and keeping human review of decisions that affect people.",
		"Check your contract, staff handbook and information governance policy before pasting client, colleague or student details into a chat. A local model is not automatically compliant, and a consumer account is rarely the right place for work records.",
	],
	"policy-plain-english": [
		"In the UK, the main rules shaping everyday AI and online safety sit with the Online Safety Act 2023 (regulated by Ofcom), the Information Commissioner's Office for data protection, the Financial Conduct Authority for financial promotions, and the AI Security Institute for frontier-model testing.",
		"Public consultations from these bodies are open to individuals and small organisations, not just large companies. If a policy change affects your community group, a short response with real examples from your area is often more useful than a technical submission.",
	],
	"make-a-game-with-ai": [
		"AI-generated art, code and sound still raise UK copyright and licensing questions. Keep a record of the tools and prompts you used, and check the store or school platform rules before publishing a game made with them.",
		"If your game is aimed at children, the ICO's Age Appropriate Design Code applies to online services likely to be accessed by under-18s. Avoid collecting names, locations or contact details unless you genuinely need them.",
	],
	"phone-settings-worth-changing": [
		"Two-step verification and passkeys work the same way in the UK, but the recovery route matters. Check that your phone number and backup email are current, and keep a printed recovery note somewhere safe at home.",
		"UK banks, HMRC and the police never ask you to read out a one-time code or approve a login prompt you did not start. Forward suspicious texts to 7726 and report scam messages to Action Fraud or Police Scotland.",
	],
};

export const newsUkContext = (slug: string): string[] | undefined =>
	NEWS_UK_CONTEXT[slug];
