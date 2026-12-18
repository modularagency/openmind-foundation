import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
	detectSensitive,
	evaluateTriage,
	redactSensitive,
	TRIAGE_STEPS,
	type AlreadyDone,
	type ClaimedIdentity,
	type ContactChannel,
	type ContextFlag,
	type Initiation,
	type Pressure,
	type RequestKind,
	type TriageAnswers,
	type TriageResult,
} from "../../lib/scam-triage";
import type { ScamChatResponse } from "../../lib/scam-chat";
import ScamChatPanel, { SCAM_CHAT_STAGES, type ScamChatTurn } from "./ScamChatPanel";
import { getContact, type ContactEntry } from "../../data/scams/contacts";
import { getRecoveryFlow } from "../../data/scams/recovery";
import { getGlossaryTerm } from "../../data/scams/glossary";

type Mode = "triage" | "live" | "recovery" | "carer";

class ScamChatRequestError extends Error {}

const QUICK_PROMPT_MESSAGES: Partial<Record<SituationId, string>> = {
	"live-now": "They're contacting me right now and I'm not sure if it is genuine.",
	"bank-text": "I received a bank text asking me to confirm something.",
	"delivery-fee": "I received a delivery fee text with a link.",
	"hmrc-call": "I had an HMRC call about tax or a refund.",
	"strange-link": "I received a strange link in a message.",
	"tech-popup": "A tech support pop-up appeared on my computer.",
	"remote-access": "Someone asked me to install remote access software.",
};

interface Option<T extends string> {
	value: T;
	label: string;
}

const CONTACT_OPTIONS: Option<ContactChannel>[] = [
	{ value: "phone", label: "Phone call" },
	{ value: "text", label: "Text message" },
	{ value: "whatsapp", label: "WhatsApp" },
	{ value: "email", label: "Email" },
	{ value: "social", label: "Social media or an advert" },
	{ value: "video-call", label: "Video call" },
	{ value: "qr-code", label: "QR code" },
	{ value: "website-app", label: "Website or app" },
	{ value: "in-person", label: "In person" },
	{ value: "post", label: "Letter or post" },
	{ value: "unsure", label: "I am not sure" },
];

const CLAIMED_OPTIONS: Option<ClaimedIdentity>[] = [
	{ value: "bank", label: "My bank" },
	{ value: "police-hmrc-council", label: "Police, HMRC, council or another official" },
	{ value: "family-friend", label: "A family member or friend" },
	{ value: "company-known", label: "A company I know" },
	{ value: "company-unknown", label: "A company I do not know" },
	{ value: "romantic", label: "Someone I met online or a romantic interest" },
	{ value: "employer-job", label: "An employer or job recruiter" },
	{ value: "celebrity", label: "A celebrity or someone endorsing something" },
	{ value: "no-one", label: "No one — just a message" },
	{ value: "unsure", label: "I am not sure" },
];

const PRESSURE_OPTIONS: Option<Pressure>[] = [
	{ value: "act-today", label: "They said to act today" },
	{ value: "dont-tell-family", label: "They said not to tell family" },
	{ value: "dont-call-bank", label: "They said not to call my bank" },
	{ value: "deadline", label: "They gave a deadline" },
	{ value: "special-opportunity", label: "They mentioned a special opportunity" },
	{ value: "none", label: "No — none of these" },
];

const REQUEST_OPTIONS: Option<RequestKind>[] = [
	{ value: "money-transfer", label: "Money or a bank transfer" },
	{ value: "gift-cards-crypto", label: "Gift cards, vouchers or crypto" },
	{ value: "card-details", label: "Card details" },
	{ value: "bank-login", label: "Online banking login" },
	{ value: "code", label: "A 6-digit code or one-time code" },
	{ value: "remote-access", label: "Installing remote-access software" },
	{ value: "documents", label: "Personal documents or identity details" },
	{ value: "qr-scan", label: "Scanning a QR code" },
	{ value: "investment", label: "An investment or trading opportunity" },
	{ value: "simple-tasks", label: "Simple paid tasks or a job" },
	{ value: "intimate-images", label: "Intimate images or a threat to share them" },
	{ value: "nothing", label: "Nothing — just chat" },
	{ value: "unsure", label: "I am not sure" },
];

const INITIATION_OPTIONS: Option<Initiation>[] = [
	{ value: "unexpected", label: "They contacted me unexpectedly" },
	{ value: "i-contacted", label: "I contacted them first" },
	{ value: "unsure", label: "I am not sure" },
];

const ALREADY_OPTIONS: Option<AlreadyDone>[] = [
	{ value: "nothing", label: "Nothing yet" },
	{ value: "replied", label: "I replied" },
	{ value: "clicked", label: "I clicked a link" },
	{ value: "paid-bank", label: "I paid by bank transfer" },
	{ value: "paid-card", label: "I paid by card" },
	{ value: "paid-crypto-gift-cash", label: "I paid by crypto, gift card or cash" },
	{ value: "shared-login", label: "I shared a password or login" },
	{ value: "shared-code", label: "I shared a code" },
	{ value: "installed", label: "I installed software or let them on my device" },
	{ value: "shared-documents", label: "I shared personal documents" },
	{ value: "courier", label: "A courier is coming or cash has been collected" },
	{ value: "intimate-threat", label: "They are threatening to share images" },
];

const CONTEXT_OPTIONS: Option<ContextFlag>[] = [
	{ value: "romance-weeks", label: "It started as a romantic or friendly chat over weeks" },
	{ value: "investment-mention", label: "There was an investment or trading opportunity" },
	{ value: "video-call", label: "It was a video call" },
	{ value: "easy-tasks", label: "They offered easy paid tasks or a job" },
	{ value: "secret", label: "They asked me to keep it secret" },
	{ value: "courier-enroute", label: "Someone is coming to collect cash or my card" },
	{ value: "intimate-threat", label: "They threatened to share intimate images" },
	{ value: "none", label: "None of these" },
];

const INITIAL: TriageAnswers = {
	contact: "unsure",
	claimed: "unsure",
	pressures: [],
	request: "unsure",
	initiation: "unsure",
	already: "nothing",
	context: [],
};

type SituationId =
	| "bank-text"
	| "delivery-fee"
	| "hmrc-call"
	| "strange-link"
	| "tech-popup"
	| "remote-access"
	| "bank-call"
	| "text-link"
	| "family-money"
	| "investment-romance"
	| "already-done"
	| "help-someone"
	| "live-now"
	| "job-task"
	| "code-request"
	| "sextortion";

type SituationIcon =
	| "bank"
	| "parcel"
	| "phone"
	| "link"
	| "popup"
	| "remote"
	| "message"
	| "family"
	| "investment"
	| "recovery"
	| "carer";

interface SituationCard {
	id: SituationId;
	title: string;
	icon: SituationIcon;
	mode: Mode;
}

// Tech pop-up and remote-access guidance stays available in the guided check,
// triage chat, scam library and recovery guides. The hero row keeps only the
// four recurring quick prompts plus the live-contact shortcut.
const SITUATION_CARDS: SituationCard[] = [
	{ id: "bank-text", title: "Bank text", icon: "bank", mode: "triage" },
	{ id: "delivery-fee", title: "Delivery fee", icon: "parcel", mode: "triage" },
	{ id: "hmrc-call", title: "HMRC call", icon: "phone", mode: "triage" },
	{ id: "strange-link", title: "Strange link", icon: "link", mode: "triage" },
];

const SITUATION_LABELS: Record<SituationId, string> = {
	"bank-text": "Bank text",
	"delivery-fee": "Delivery fee",
	"hmrc-call": "HMRC call",
	"strange-link": "Strange link",
	"tech-popup": "Tech pop-up",
	"remote-access": "Remote access",
	"bank-call": "A bank or police call",
	"text-link": "A text, email or link",
	"family-money": "Family asking for money",
	"investment-romance": "Investment or online romance",
	"already-done": "I've already paid or shared details",
	"help-someone": "Help someone else",
	"live-now": "They're contacting me right now",
	"job-task": "A job or task offer",
	"code-request": "A request for a code",
	sextortion: "Threats to share intimate images",
};

function SituationIcon({ icon }: { icon: SituationIcon }) {
	const common = {
		width: 22,
		height: 22,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 1.7,
		strokeLinecap: "round" as const,
		strokeLinejoin: "round" as const,
		"aria-hidden": true,
	};
	if (icon === "bank") return <svg {...common}><path d="M3 21h18" /><path d="M4 10h16" /><path d="m12 3 9 5v2H3V8l9-5Z" /><path d="M6 10v8M10 10v8M14 10v8M18 10v8" /></svg>;
	if (icon === "parcel") return <svg {...common}><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" /><path d="m3 8 9 5 9-5M12 13v8M7.5 5.5l9 5" /></svg>;
	if (icon === "link") return <svg {...common}><path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1" /><path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1" /></svg>;
	if (icon === "popup") return <svg {...common}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /><path d="M12 8v3M12 13h.01" /></svg>;
	if (icon === "remote") return <svg {...common}><rect x="3" y="4" width="14" height="10" rx="2" /><path d="M7 18h6M10 14v4" /><rect x="15" y="10" width="6" height="8" rx="1.5" /></svg>;
	if (icon === "phone") return <svg {...common}><path d="M6 3h3l2 5-2 1.5a12 12 0 0 0 5.5 5.5L16 13l5 2v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4 6.2 2 2 0 0 1 6 3Z" /></svg>;
	if (icon === "message") return <svg {...common}><path d="M20 12a7 7 0 0 1-7 7H8l-4 2v-6.5A7 7 0 0 1 11 5h2a7 7 0 0 1 7 7Z" /><path d="M9 11h6M9 14h4" /></svg>;
	if (icon === "family") return <svg {...common}><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.5" /><path d="M14.5 20a4.5 4.5 0 0 1 6.5-3.8" /></svg>;
	if (icon === "investment") return <svg {...common}><path d="M4 19V5M4 19h16" /><path d="m7 15 4-4 3 2 4-5" /><path d="M15 8h3v3" /></svg>;
	if (icon === "recovery") return <svg {...common}><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></svg>;
	return <svg {...common}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>;
}

function ContactCard({ contactKey }: { contactKey: string }) {
	const contact = getContact(contactKey as never) as ContactEntry | undefined;
	if (!contact) return null;
	const tel = contact.phone ? contact.phone.replace(/[^\d+]/g, "") : undefined;
	return (
		<li className="scam-contact">
			<span className="scam-contact__label">{contact.label}</span>
			<span className="scam-contact__lines">
				{contact.phone && <a href={`tel:${tel}`}>{contact.phone}</a>}
				{contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
				{contact.url && (
					<a href={contact.url} target="_blank" rel="noopener noreferrer">
						{contact.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
					</a>
				)}
			</span>
			<p>{contact.description}</p>
		</li>
	);
}

function ResultView({ result, onRestart }: { result: TriageResult; onRestart: () => void }) {
	const recovery = result.recoveryPath ? getRecoveryFlow(result.recoveryPath) : null;
	const scotlandPolice = getContact("police-scotland-101");
	const scotlandAdvice = getContact("advice-direct-scotland");
	const glossaryEntries = result.glossaryTerms
		.map((id) => getGlossaryTerm(id))
		.filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
	const [scriptCopied, setScriptCopied] = useState(false);
	const copyScript = async () => {
		try {
			await navigator.clipboard.writeText(result.verificationScript);
			setScriptCopied(true);
			window.setTimeout(() => setScriptCopied(false), 2200);
		} catch {
			setScriptCopied(false);
		}
	};

	return (
		<div className="scam-result scam-result--panel" aria-live="polite">
			<div data-print-full>
				{result.sensitiveFindings.length > 0 && (
					<p className="scam-warning-inline" role="alert">
						It looks like the text you pasted may contain a card number, password or one-time code. We have not repeated it back. Please do not paste real credentials here. If this is real, contact your bank and change that password now.
					</p>
				)}

				<section className="scam-result__card" aria-labelledby="result-assessment-title">
					<h3 id="result-assessment-title" className="scam-result__heading">Calm assessment</h3>
					<p>{result.assessment}</p>
					<div className="scam-result__subblock">
						<h4 className="scam-result__subheading">What happens next</h4>
						<p>{result.whatNext}</p>
					</div>
				</section>

				<section className="scam-result__card" aria-labelledby="result-steps-title">
					<h3 id="result-steps-title" className="scam-result__heading">Next steps</h3>
					<div className="scam-result__now">
						<span className="scam-result__now-num" aria-hidden="true">1</span>
						<div>
							<h4 className="scam-result__now-title">Do this now</h4>
							<p>{result.oneStepNow}</p>
						</div>
					</div>
					<div className="scam-result__subblock">
						<h4 className="scam-result__subheading">Immediate safe steps</h4>
						<ol className="scam-result__steps">
							{result.immediateSteps.map((step) => (
								<li key={step}>{step}</li>
							))}
						</ol>
					</div>
					<div className="scam-result__subblock">
						<div className="scam-result__subhead-row">
							<h4 className="scam-result__subheading">Exact verification script</h4>
							<button type="button" className="scam-script__copy" onClick={copyScript} aria-label="Copy verification script">
								{scriptCopied ? "Copied" : "Copy script"}
							</button>
						</div>
						<blockquote className="scam-script">{result.verificationScript}</blockquote>
						<p className="scam-privacy">
							Never verify using contact details the contact gave you. Hang up, wait for the dialling tone or use a different phone, then call the number on your card, statement or saved in your phone.
						</p>
					</div>
				</section>

				<section className="scam-result__card" aria-labelledby="result-evidence-title">
					<h3 id="result-evidence-title" className="scam-result__heading">Evidence and what to watch out for</h3>
					{result.matchedPatterns.length > 0 && (
						<ul className="scam-result__items">
							{result.matchedPatterns.map((pattern) => (
								<li key={pattern}>Matched pattern: {pattern}</li>
							))}
						</ul>
					)}
					{glossaryEntries.length > 0 && (
						<div className="scam-result__subblock">
							<h4 className="scam-result__subheading">Words in this result</h4>
							<ul className="scam-result__items">
								{glossaryEntries.map((entry) => (
									<li key={entry.id}>
										<strong>{entry.term}:</strong> {entry.short}
									</li>
								))}
							</ul>
						</div>
					)}
					<div className="scam-result__subblock">
						<h4 className="scam-result__subheading">Sources and review</h4>
						<ul className="scam-result__items">
							{result.sources.map((source) => (
								<li key={source.url}>
									<a href={source.url} target="_blank" rel="noopener noreferrer">
										{source.label}
									</a>{" "}
									— {source.organization} (Tier {source.tier}, reviewed {source.lastReviewed})
								</li>
							))}
						</ul>
						<p className="scam-privacy">
							This is educational guidance and scam-pattern checking only, not legal, financial or emergency police advice. Last reviewed {result.lastReviewed}.
						</p>
					</div>
				</section>

				{recovery && (
					<section className="scam-result__card scam-result__recovery" aria-labelledby="result-recovery-title">
						<h3 id="result-recovery-title" className="scam-result__heading">Recovery guide</h3>
						<a className="scam-result__action-card om-card-interactive" href={`/scam-checker/report-and-recover#${recovery.key}`}>
							<span className="scam-result__action-title">Open the full recovery steps: {recovery.title}</span>
							<span className="scam-result__action-arrow" aria-hidden="true">→</span>
						</a>
					</section>
				)}

				<section className="scam-result__card" aria-labelledby="result-contacts-title">
					<h3 id="result-contacts-title" className="scam-result__heading">Where to check and report in the UK</h3>
					<ul className="scam-contact-list">
						{result.contacts.map((key) => (
							<ContactCard key={key} contactKey={key} />
						))}
					</ul>
					<div className="scam-result__subblock">
						<h4 className="scam-result__subheading">In Scotland</h4>
						<ul className="scam-contact-list">
							<ContactCard contactKey="police-scotland-101" />
							<ContactCard contactKey="advice-direct-scotland" />
						</ul>
						<p className="scam-privacy">
							{scotlandPolice.label}: {scotlandPolice.phone}. {scotlandAdvice.label}: {scotlandAdvice.phone}.
						</p>
					</div>
				</section>

				<section className="scam-result__card scam-result__support" aria-labelledby="result-support-title">
					<h3 id="result-support-title" className="scam-result__heading">You are not alone</h3>
					<p>{result.reassurance}</p>
					<ul className="scam-contact-list">
						{result.supportContacts.map((key) => (
							<ContactCard key={key} contactKey={key} />
						))}
					</ul>
				</section>

				<div className="scam-result__actions-bar">
					<button type="button" className="scam-btn scam-btn--primary scam-print-button" onClick={() => window.print()}>
						Print / Save as PDF
					</button>
					<button type="button" className="scam-btn" onClick={onRestart}>
						Start again
					</button>
				</div>
			</div>

			<div className="print-only" aria-hidden="true">
				<h2>Scam Checker summary</h2>
				{result.printSummary.split("\n").map((line, index) => (
					<p key={index}>{line}</p>
				))}
				<p>{result.reassurance}</p>
			</div>
		</div>
	);
}

export default function ScamTriage() {
	const stop159 = getContact("stop-scams-159");
	const emergency999 = getContact("emergency-999");
	const stop159Tel = stop159.phone ? stop159.phone.replace(/[^\d+]/g, "") : "";
	const emergencyTel = emergency999.phone ? emergency999.phone.replace(/[^\d+]/g, "") : "";
	const [mode, setMode] = useState<Mode>("triage");
	const [answers, setAnswers] = useState<TriageAnswers>(INITIAL);
	const [step, setStep] = useState(-1);
	const [result, setResult] = useState<TriageResult | null>(null);
	const [messageText, setMessageText] = useState("");
	const [situationQuery, setSituationQuery] = useState("");
	const [finderNote, setFinderNote] = useState("");
	const [chatTurns, setChatTurns] = useState<ScamChatTurn[]>([]);
	const stepHeadingRef = useRef<HTMLHeadingElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const situationInputRef = useRef<HTMLInputElement>(null);
	const chatPanelRef = useRef<HTMLDivElement>(null);
	const chatSeq = useRef(0);
	const chatTimers = useRef<number[]>([]);
	const chatControllers = useRef<Map<number, AbortController>>(new Map());

	useEffect(
		() => () => {
			for (const timer of chatTimers.current) window.clearTimeout(timer);
			for (const controller of chatControllers.current.values()) controller.abort();
		},
		[],
	);

	const stepId = step >= 0 ? TRIAGE_STEPS[step] : null;
	const sensitiveInPaste = useMemo(() => (messageText.trim().length > 10 ? detectSensitive(messageText) : []), [messageText]);

	const setAnswer = <K extends keyof TriageAnswers>(key: K, value: TriageAnswers[K]) => {
		setAnswers((prev) => ({ ...prev, [key]: value }));
	};

	const toggle = <K extends "pressures" | "context">(key: K, value: TriageAnswers[K][number]) => {
		setAnswers((prev) => {
			const current = prev[key] as string[];
			let next: string[];
			if (value === "none") {
				next = ["none"];
			} else {
				next = current.filter((v) => v !== "none");
				if (next.includes(value)) {
					next = next.filter((v) => v !== value);
				} else {
					next.push(value);
				}
				if (next.length === 0) next = ["none"];
			}
			return { ...prev, [key]: next } as TriageAnswers;
		});
	};

	const chooseMode = (nextMode: Mode) => {
		setMode(nextMode);
		setFinderNote("");
		setResult(null);
		setStep(-1);
		setAnswers(INITIAL);
	};

	const clearSituationQuery = () => {
		setSituationQuery("");
		setFinderNote("");
		situationInputRef.current?.focus();
	};

	const scrollToChat = () => {
		window.requestAnimationFrame(() => {
			const target = chatPanelRef.current;
			if (!target) return;
			const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
			target.focus({ preventScroll: true });
		});
	};

	const updateChatTurn = (id: number, patch: Partial<ScamChatTurn>) => {
		setChatTurns((prev) =>
			prev.map((turn) => (turn.id === id ? { ...turn, ...patch } : turn)),
		);
	};

	const runScamChat = async (rawMessage: string, retryId?: number) => {
		const trimmed = rawMessage.trim();
		if (!trimmed) return;
		const id = retryId ?? ++chatSeq.current;
		const sensitive = detectSensitive(trimmed).length > 0;
		const redacted = redactSensitive(trimmed);

		if (retryId === undefined) {
			setChatTurns((prev) => [
				...prev.slice(-4),
				{
					id,
					message: redacted,
					status: "loading",
					stage: 0,
					sensitiveRedacted: sensitive,
				},
			]);
		} else {
			setChatTurns((prev) =>
				prev.map((turn) =>
					turn.id === id
						? {
								...turn,
								message: redacted,
								status: "loading",
								stage: 0,
								sensitiveRedacted: turn.sensitiveRedacted || sensitive,
								response: undefined,
								error: undefined,
							}
						: turn,
				),
			);
		}

		setFinderNote("");
		scrollToChat();

		const turnTimers: number[] = [];
		const scheduleStage = (stage: number, delay: number) => {
			const timer = window.setTimeout(() => {
				setChatTurns((prev) =>
					prev.map((turn) =>
						turn.id === id && turn.status === "loading" && turn.stage < stage
							? { ...turn, stage }
							: turn,
					),
				);
			}, delay);
			turnTimers.push(timer);
			chatTimers.current.push(timer);
		};
		scheduleStage(1, 250);
		scheduleStage(2, 500);

		const controller = new AbortController();
		chatControllers.current.set(id, controller);
		const timeoutId = window.setTimeout(() => controller.abort(), 15_000);
		const startedAt = Date.now();

		try {
			const res = await fetch("/api/scam-chat", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ message: redacted }),
				signal: controller.signal,
			});

			let data: unknown = null;
			try {
				data = await res.json();
			} catch {
				data = null;
			}

			if (!res.ok) {
				const code = (data as { error?: string } | null)?.error;
				if (code === "message-too-long") {
					throw new ScamChatRequestError(
						"That message is a little long. Try the key details in under 1,200 characters.",
					);
				}
				if (code === "missing-message") {
					throw new ScamChatRequestError(
						"Add a few words about what happened and try again.",
					);
				}
				throw new ScamChatRequestError(
					"The guidance service returned an error. Please try again in a moment.",
				);
			}

			const response = data as ScamChatResponse | null;
			if (
				!response ||
				!response.guidance ||
				!Array.isArray(response.guidance.action_steps)
			) {
				throw new ScamChatRequestError(
					"The guidance service sent an unexpected response. Please try again.",
				);
			}

			// Keep the calm staged feedback visible long enough to read, even
			// when the local Worker answers almost instantly.
			const elapsed = Date.now() - startedAt;
			if (elapsed < 750) {
				await new Promise((resolve) => window.setTimeout(resolve, 750 - elapsed));
			}
			if (controller.signal.aborted) {
				throw new DOMException("Aborted", "AbortError");
			}

			setChatTurns((prev) =>
				prev.map((turn) =>
					turn.id === id
						? {
								...turn,
								status: "ready",
								stage: SCAM_CHAT_STAGES.length,
								response: {
									...response,
									sensitive_redacted:
										response.sensitive_redacted || sensitive,
								},
								error: undefined,
							}
						: turn,
				),
			);
		} catch (error) {
			const aborted = error instanceof DOMException && error.name === "AbortError";
			const message = aborted
				? "The check took too long to respond. Check your connection and try again."
				: error instanceof ScamChatRequestError
					? error.message
					: "Check your connection and try again.";
			updateChatTurn(id, { status: "error", error: message });
		} finally {
			window.clearTimeout(timeoutId);
			for (const timer of turnTimers) {
				window.clearTimeout(timer);
				chatTimers.current = chatTimers.current.filter((item) => item !== timer);
			}
			chatControllers.current.delete(id);
		}
	};

	const resetChat = () => {
		for (const controller of chatControllers.current.values()) controller.abort();
		chatControllers.current.clear();
		for (const timer of chatTimers.current) window.clearTimeout(timer);
		chatTimers.current = [];
		setChatTurns([]);
		setSituationQuery("");
		setFinderNote("");
		situationInputRef.current?.focus();
	};

	const handleSituationSearch = (event: { preventDefault: () => void }) => {
		event.preventDefault();
		const query = situationQuery.trim();
		if (!query) {
			setFinderNote("Type a few words, or pick a card below.");
			situationInputRef.current?.focus();
			return;
		}
		setSituationQuery("");
		void runScamChat(query);
	};

	const submitQuickPrompt = (id: SituationId) => {
		const message = QUICK_PROMPT_MESSAGES[id] ?? SITUATION_LABELS[id];
		void runScamChat(message);
	};

	const start = () => {
		setResult(null);
		setAnswers({ ...INITIAL, messageText: messageText.trim() || undefined });
		setStep(0);
		setFinderNote("");
	};

	const finish = () => {
		const completed: TriageAnswers = {
			...answers,
			messageText: messageText.trim() || undefined,
		};
		setResult(evaluateTriage(completed));
	};

	const next = () => {
		if (step >= TRIAGE_STEPS.length - 1) finish();
		else setStep((s) => s + 1);
		window.requestAnimationFrame(() => stepHeadingRef.current?.focus());
	};

	const back = () => {
		if (step > 0) setStep((s) => s - 1);
		window.requestAnimationFrame(() => stepHeadingRef.current?.focus());
	};

	const restart = () => {
		setAnswers(INITIAL);
		setMessageText("");
		setResult(null);
		setStep(-1);
	};

	const renderOptions = <T extends string>(
		key: "contact" | "claimed" | "request" | "initiation" | "already",
		options: Option<T>[],
	) => (
		<div className="scam-options" role="group" aria-label="Answer options">
			{options.map((option) => {
				const selected = answers[key] === option.value;
				return (
					<button
						key={option.value}
						type="button"
						className="scam-option"
						aria-pressed={selected}
						onClick={() => setAnswer(key, option.value as never)}
					>
						<span className="scam-option__mark" aria-hidden="true">{selected ? "✓" : ""}</span>
						<span>{option.label}</span>
					</button>
				);
			})}
		</div>
	);

	return (
		<div className="scam-experience">
			<section className="scam-finder scam-finder--prompt" aria-labelledby="scam-finder-title">
				<div className="scam-finder__prompt">
					<h1 id="scam-finder-title" className="scam-finder__title">Scam Checker</h1>
					<form className="scam-finder__form scam-finder__form--prompt" onSubmit={handleSituationSearch} role="search">
						<label className="visually-hidden" htmlFor="scam-situation-search">Describe what happened</label>
						<div className={`scam-finder__input-wrap scam-finder__input-wrap--prompt${situationQuery ? " has-clear" : ""}`}>
							<input
								ref={situationInputRef}
								id="scam-situation-search"
								className="scam-finder__input"
								type="search"
								value={situationQuery}
								onChange={(event) => setSituationQuery(event.currentTarget.value)}
								placeholder="Paste a suspicious text, email, link, or describe what happened"
								autoComplete="off"
							/>
							{situationQuery && (
								<button
									type="button"
									className="scam-finder__clear"
									aria-label="Clear question"
									onClick={clearSituationQuery}
								>
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
								</button>
							)}
							<button type="submit" className="scam-finder__arrow" aria-label="Check this">
								<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></svg>
							</button>
						</div>
					</form>
					{finderNote && <p className="scam-finder__note" role="status" aria-live="polite">{finderNote}</p>}
				</div>
				<div className="scam-quick-row" role="group" aria-label="Quick situations">
					<button
						type="button"
						className="scam-quick-card"
						aria-pressed={false}
						onClick={() => submitQuickPrompt("live-now")}
					>
						<span className="scam-quick-card__icon">
							<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
								<path d="M12 9v4" />
								<path d="M12 17h.01" />
							</svg>
						</span>
						<span className="scam-quick-card__title">They're contacting me</span>
					</button>
					{SITUATION_CARDS.map((card, index) => (
						<button
							key={card.id}
							type="button"
							className="scam-quick-card"
							style={{ "--i": index } as CSSProperties}
							aria-pressed={false}
							onClick={() => submitQuickPrompt(card.id)}
						>
							<span className="scam-quick-card__icon"><SituationIcon icon={card.icon} /></span>
							<span className="scam-quick-card__title">{card.title}</span>
						</button>
					))}
				</div>
			</section>

			{chatTurns.length > 0 && (
				<div
					ref={chatPanelRef}
					tabIndex={-1}
					id="scam-chat"
					className="scam-chat-anchor"
				>
					<ScamChatPanel
						turns={chatTurns}
						onRetry={(turn) => void runScamChat(turn.message, turn.id)}
						onReset={resetChat}
					/>
				</div>
			)}

			<div className="scam-scroll-button-row">
				<button
					type="button"
					className="scam-scroll-button"
					aria-label="Scroll to what is happening right now"
					onClick={() => {
						const target = document.getElementById('tool-title');
						if (target) {
							target.scrollIntoView({ behavior: 'smooth' });
						}
					}}
				>
					<svg className="icon-down" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
						<path d="M12 5v14" />
						<path d="m19 12-7 7-7-7" />
					</svg>
					<span>What is happening right now?</span>
				</button>
			</div>

			<section className="scam-section scam-stage-section" aria-labelledby="tool-title">
				<div className="scam-section__head">
					<h2 id="tool-title">What is happening right now?</h2>
					<p>Choose the closest match for a guided check that runs only in your browser.</p>
				</div>
			<div className="scam-tool__stage" ref={stageRef} tabIndex={-1} id="scam-tool-stage">
			<div className="scam-mode-grid" role="group" aria-label="Choose what is happening">
				<button type="button" className="scam-mode-button om-card-interactive" style={{ "--i": 0 } as CSSProperties} aria-pressed={mode === "triage"} onClick={() => chooseMode("triage")}>
					<strong>Something just happened — is this a scam?</strong>
					<span>Answer a few short questions about a message or call.</span>
				</button>
				<button type="button" className="scam-mode-button om-card-interactive" style={{ "--i": 1 } as CSSProperties} aria-pressed={mode === "live"} onClick={() => chooseMode("live")}>
					<strong>They're contacting me right now</strong>
					<span>What to do while someone is on the phone or at the door.</span>
				</button>
				<button type="button" className="scam-mode-button om-card-interactive" style={{ "--i": 2 } as CSSProperties} aria-pressed={mode === "recovery"} onClick={() => chooseMode("recovery")}>
					<strong>I've already paid, clicked or shared details</strong>
					<span>Clear recovery steps for banks, cards, passwords and more.</span>
				</button>
				<button type="button" className="scam-mode-button om-card-interactive" style={{ "--i": 3 } as CSSProperties} aria-pressed={mode === "carer"} onClick={() => chooseMode("carer")}>
					<strong>Help someone else</strong>
					<span>Guidance and printable sheets for family and carers.</span>
				</button>
			</div>
			<div className="scam-stage__panel">

			{mode === "live" && (
				<div className="scam-result">
					<h2 className="scam-wizard__question">Someone is contacting me right now</h2>
					<ol className="scam-steps">
						<li>You can put the phone down. Genuine organisations will understand.</li>
						<li>If you haven't paid anything: you can stop here. Nothing is lost.</li>
						<li>
							If money has already been sent: call your bank now — dial <a href={`tel:${stop159Tel}`}>{stop159.phone}</a> (free) or the number on your card. Say: “I think I've been scammed. I need help stopping a payment.”
						</li>
						<li>If a courier is on their way or someone is waiting for cash: call <a href={`tel:${emergencyTel}`}>{emergency999.phone}</a>.</li>
					</ol>
				</div>
			)}

			{mode === "recovery" && (
				<div className="scam-result">
					<h2 className="scam-wizard__question">I've already paid, clicked or shared details</h2>
					<p>
						Choose the closest match. You do not have to read everything at once. Each guide starts with one clear step.
					</p>
					<div className="scam-grid scam-grid--2">
						<a className="scam-card om-card-interactive" href="/scam-checker/report-and-recover#app-fraud">
							<h3>Paid by bank transfer</h3>
							<p>Call your bank on {stop159.phone} or the number on your card. Ask about APP fraud reimbursement.</p>
						</a>
						<a className="scam-card om-card-interactive" href="/scam-checker/report-and-recover#card-payment">
							<h3>Paid by card</h3>
							<p>Chargeback and Section 75 explained, and how to contact your bank.</p>
						</a>
						<a className="scam-card om-card-interactive" href="/scam-checker/report-and-recover#shared-login">
							<h3>Shared a password or code</h3>
							<p>Change your email password first, then other accounts, and turn on two-step verification or passkeys.</p>
						</a>
						<a className="scam-card om-card-interactive" href="/scam-checker/report-and-recover">
							<h3>See all recovery guides</h3>
							<p>Crypto, card details, remote access, identity data and sextortion.</p>
						</a>
					</div>
				</div>
			)}

			{mode === "carer" && (
				<div className="scam-result">
					<h2 className="scam-wizard__question">Help someone else</h2>
					<p>
						If you are supporting a parent, neighbour or friend, start with calm facts and one next step. Our carer page has conversation scripts, safe-word guidance and printable one-page cheat sheets.
					</p>
					<div className="scam-btn-row">
						<a className="scam-btn scam-btn--primary" href="/scam-checker/help-someone-else">
							Open the carer guide
						</a>
						<a className="scam-btn" href="/scam-checker/protect-yourself">
							Safe words and verification scripts
						</a>
					</div>
				</div>
			)}

			{mode === "triage" && (
				<div className="scam-triage">
					{result ? (
						<ResultView result={result} onRestart={restart} />
					) : step === -1 ? (
						<div className="scam-result">
							<div className="scam-tool__head">
								<h2>Pause here for a moment.</h2>
								<p>
									We will ask 7 short questions about what happened. You can answer in your own words and you never need to paste a message. The check never declares “this is a scam”. It explains the pattern and gives one clear next step.
								</p>
							</div>
							<details className="scam-details">
								<summary>Optional: paste the message (kept on this page only)</summary>
								<div className="scam-text-field">
									<label htmlFor="scam-message-input">
										What you paste stays on this page. We don't save it or send it anywhere.
									</label>
									<textarea
										id="scam-message-input"
										value={messageText}
										onChange={(event) => setMessageText(event.currentTarget.value)}
										rows={5}
										placeholder="Paste the message here if you have one. You can skip this and just answer the questions."
									/>
								</div>
								<p className="scam-warning-inline">
									Never paste real passwords, card numbers, or one-time codes here — or anywhere.
								</p>
								{sensitiveInPaste.length > 0 && (
									<p className="scam-warning-inline" role="alert">
										This looks like it may contain a card number, password or code. Please remove it. Do not share real credentials here.
									</p>
								)}
								<p className="scam-privacy">
									Nothing you type is stored, sent or saved. This check runs only in your browser.
								</p>
							</details>
							<div className="scam-btn-row">
								<button type="button" className="scam-btn scam-btn--primary" onClick={start}>
									Start the check
								</button>
								<a className="scam-btn" href="/scam-checker/scam-library">
									Browse the scam library
								</a>
							</div>
						</div>
					) : (
						<div className="scam-wizard">
							<div className="scam-wizard__meta">
								<span>Question {step + 1} of {TRIAGE_STEPS.length}</span>
								<span>Take your time</span>
							</div>

							{stepId === "contact" && (
								<>
									<h2 ref={stepHeadingRef} tabIndex={-1} className="scam-wizard__question">How did they contact you?</h2>
									<p className="scam-wizard__help">Choose the closest option. You can change your answer before you finish.</p>
									{renderOptions("contact", CONTACT_OPTIONS)}
								</>
							)}
							{stepId === "claimed" && (
								<>
									<h2 ref={stepHeadingRef} tabIndex={-1} className="scam-wizard__question">Who did they say they were?</h2>
									<p className="scam-wizard__help">A familiar name or logo is not proof. We are checking the pattern, not accusing anyone.</p>
									{renderOptions("claimed", CLAIMED_OPTIONS)}
								</>
							)}
							{stepId === "pressures" && (
								<>
									<h2 ref={stepHeadingRef} tabIndex={-1} className="scam-wizard__question">Did they create urgency or secrecy?</h2>
									<p className="scam-wizard__help">Choose any that apply, or choose none.</p>
									<div className="scam-options" role="group" aria-label="Urgency or secrecy">
										{PRESSURE_OPTIONS.map((option) => {
											const selected = answers.pressures.includes(option.value);
											return (
												<button
													key={option.value}
													type="button"
													className="scam-option"
													aria-pressed={selected}
													onClick={() => toggle("pressures", option.value)}
												>
													<span className="scam-option__mark" aria-hidden="true">{selected ? "✓" : ""}</span>
													<span>{option.label}</span>
												</button>
											);
										})}
									</div>
								</>
							)}
							{stepId === "request" && (
								<>
									<h2 ref={stepHeadingRef} tabIndex={-1} className="scam-wizard__question">What did they ask for?</h2>
									<p className="scam-wizard__help">Even if nothing has been sent, the request tells us which pattern this matches.</p>
									{renderOptions("request", REQUEST_OPTIONS)}
								</>
							)}
							{stepId === "initiation" && (
								<>
									<h2 ref={stepHeadingRef} tabIndex={-1} className="scam-wizard__question">Did they contact you unexpectedly, or did you contact them?</h2>
									{renderOptions("initiation", INITIATION_OPTIONS)}
								</>
							)}
							{stepId === "already" && (
								<>
									<h2 ref={stepHeadingRef} tabIndex={-1} className="scam-wizard__question">Have you already replied, clicked, paid, or installed anything?</h2>
									<p className="scam-wizard__help">If you have not done anything yet, choose “Nothing yet”. Stopping before paying is a real win.</p>
									{renderOptions("already", ALREADY_OPTIONS)}
								</>
							)}
							{stepId === "context" && (
								<>
									<h2 ref={stepHeadingRef} tabIndex={-1} className="scam-wizard__question">Does anything else fit?</h2>
									<p className="scam-wizard__help">Choose any that apply, or choose none.</p>
									<div className="scam-options" role="group" aria-label="More context">
										{CONTEXT_OPTIONS.map((option) => {
											const selected = answers.context.includes(option.value);
											return (
												<button
													key={option.value}
													type="button"
													className="scam-option"
													aria-pressed={selected}
													onClick={() => toggle("context", option.value)}
												>
													<span className="scam-option__mark" aria-hidden="true">{selected ? "✓" : ""}</span>
													<span>{option.label}</span>
												</button>
											);
										})}
									</div>
								</>
							)}

							<div className="scam-btn-row">
								{step > 0 && (
									<button type="button" className="scam-btn" onClick={back}>
										Back
									</button>
								)}
								<button type="button" className="scam-btn scam-btn--primary" onClick={next}>
									{step === TRIAGE_STEPS.length - 1 ? "See my next step" : "Continue"}
								</button>
							</div>
						</div>
					)}
				</div>
			)}
			</div>
			</div>
			</section>
		</div>
	);
}
