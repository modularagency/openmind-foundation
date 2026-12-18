import { useMemo, useState } from "react";
import { SCAM_CATEGORIES, SCAM_RECORDS, type CategoryId, type ScamRecord } from "../../data/scams";
import { getContact, type ContactEntry } from "../../data/scams/contacts";
import { getRecoveryFlow } from "../../data/scams/recovery";
import { relatedLinksFor } from "../../data/scams/related";

const CHANNELS = [
	["all", "All channels"],
	["phone", "Phone"],
	["sms", "Text"],
	["whatsapp", "WhatsApp"],
	["email", "Email"],
	["social", "Social media"],
	["video-call", "Video call"],
	["qr-code", "QR code"],
	["website-app", "Website or app"],
	["in-person", "In person"],
	["post", "Post"],
] as const;

function ContactLine({ contactKey }: { contactKey: string }) {
	const contact = getContact(contactKey as never) as ContactEntry | undefined;
	if (!contact) return null;
	return (
		<li>
			<strong>{contact.label}</strong>
			{contact.phone ? ` — ${contact.phone}` : ""}
			{contact.url ? (
				<>
					{" — "}
					<a href={contact.url} target="_blank" rel="noopener noreferrer">
						{contact.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
					</a>
				</>
			) : null}
			<span> — {contact.description}</span>
		</li>
	);
}

function RecordCard({ record }: { record: ScamRecord }) {
	const recovery = getRecoveryFlow(record.recoveryPath);
	const related = relatedLinksFor(record.category);
	return (
		<details className="scam-record">
			<summary>
				<div className="scam-record__top">
					<span className="scam-pill">{SCAM_CATEGORIES.find((c) => c.id === record.category)?.label}</span>
					<span className="scam-pill">{record.riskLevel.replace(/-/g, " ")}</span>
					{record.channels.slice(0, 3).map((channel) => (
						<span key={channel} className="scam-pill">{channel.replace("-", " ")}</span>
					))}
				</div>
				<h3 className="scam-record__title">{record.title}</h3>
				<p className="scam-record__summary">{record.plainEnglishSummary}</p>
				<p className="scam-record__summary"><strong>Also called:</strong> {record.aliases.join(", ")}</p>
			</summary>
			<div className="scam-record__body">
				<div className="scam-record__block">
					<h4>How AI shapes this</h4>
					<p>{record.howAiChangesIt}</p>
					{record.aiTechniques && record.aiTechniques.length > 0 && (
						<p className="scam-pill">AI techniques: {record.aiTechniques.join(", ")}</p>
					)}
				</div>

				<div className="scam-record__cols">
					<div className="scam-record__block">
						<h4>What to watch for</h4>
						<ul>
							{record.commonTactics.map((tactic) => <li key={tactic}>{tactic}</li>)}
						</ul>
					</div>
					<div className="scam-record__block">
						<h4>Calm signals</h4>
						<ul>
							{record.calmSignals.map((signal) => <li key={signal}>{signal}</li>)}
						</ul>
						{record.greenFlags && record.greenFlags.length > 0 && (
							<>
								<h4>Legitimate behaviour</h4>
								<ul>
									{record.greenFlags.map((flag) => <li key={flag}>{flag}</li>)}
								</ul>
							</>
						)}
					</div>
				</div>

				{record.redFlagPhrases && record.redFlagPhrases.length > 0 && (
					<div className="scam-record__block">
						<h4>Example wording</h4>
						{record.redFlagPhrases.map((phrase) => (
							<blockquote key={phrase} className="scam-record__quote">{phrase}</blockquote>
						))}
					</div>
				)}

				<div className="scam-record__block">
					<h4>How the pressure works</h4>
					<p>{record.urgencyModel}</p>
				</div>

				<div className="scam-record__block">
					<h4>Calm next steps</h4>
					<ol className="scam-steps">
						{record.whatToDoStepByStep.map((step) => <li key={step}>{step}</li>)}
					</ol>
				</div>

				<div className="scam-record__block">
					<h4>Exact verification script</h4>
					<blockquote className="scam-script">{record.verificationScript}</blockquote>
					<p className="scam-privacy">
						Never verify using contact details the contact gave you. Use a number or app you already have.
					</p>
				</div>

				<div className="scam-record__block">
					<h4>UK support and reporting</h4>
					<ul>
						{record.ukSupportAndReporting.map((key) => <ContactLine key={key} contactKey={key} />)}
					</ul>
					<p>
						Recovery guide: <a href={`/scam-checker/report-and-recover#${recovery.key}`}>{recovery.title}</a>
					</p>
				</div>

				<div className="scam-record__cols">
					<div className="scam-record__block">
						<h4>Who this affects</h4>
						<p>{record.affectsGroups.join(", ")}</p>
						{record.seasonality && <p><strong>Seasonality:</strong> {record.seasonality}</p>}
						{record.scotlandNotes && <p><strong>Scotland:</strong> {record.scotlandNotes}</p>}
						<p><strong>Payment methods:</strong> {record.paymentMethods.join(", ")}</p>
					</div>
					<div className="scam-record__block">
						<h4>Related OpenMind reading</h4>
						<ul>
							{related.map((link) => (
								<li key={link.href}><a href={link.href}>{link.label}</a></li>
							))}
						</ul>
					</div>
				</div>

				<div className="scam-record__block">
					<h4>Trusted sources</h4>
					<ul>
						{record.sources.map((source) => (
							<li key={`${source.url}-${source.label}`}>
								<a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a> — {source.organization} (Tier {source.tier}, reviewed {source.lastReviewed})
							</li>
						))}
					</ul>
					<p className="scam-privacy">Last reviewed {record.lastReviewed}.</p>
				</div>
			</div>
		</details>
	);
}

export default function ScamLibrary() {
	const [category, setCategory] = useState<CategoryId | "all">("all");
	const [channel, setChannel] = useState<string>("all");
	const [query, setQuery] = useState("");

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return SCAM_RECORDS.filter((record) => {
			if (category !== "all" && record.category !== category) return false;
			if (channel !== "all" && !record.channels.includes(channel as never)) return false;
			if (!q) return true;
			const text = [
				record.title,
				...record.aliases,
				record.plainEnglishSummary,
				...record.commonTactics,
				...(record.redFlagPhrases ?? []),
			].join(" ").toLowerCase();
			return text.includes(q);
		});
	}, [category, channel, query]);

	return (
		<div>
			<div className="scam-filters">
				<div className="scam-text-field">
					<label htmlFor="scam-library-search">Search the scam library</label>
					<input
						id="scam-library-search"
						className="scam-search"
						type="search"
						value={query}
						onChange={(event) => setQuery(event.currentTarget.value)}
						placeholder="Try “parcel”, “Hi Mum”, “HMRC refund” or “crypto”"
					/>
				</div>
				<div>
					<p className="scam-filter-label">Category</p>
					<div className="scam-filter-row" role="group" aria-label="Filter by category">
						<button type="button" className="scam-filter-chip" aria-pressed={category === "all"} onClick={() => setCategory("all")}>All ({SCAM_RECORDS.length})</button>
						{SCAM_CATEGORIES.map((cat) => (
							<button
								key={cat.id}
								type="button"
								className="scam-filter-chip"
								aria-pressed={category === cat.id}
								onClick={() => setCategory(cat.id)}
							>
								{cat.label}
							</button>
						))}
					</div>
				</div>
				<div>
					<p className="scam-filter-label">Channel</p>
					<div className="scam-filter-row" role="group" aria-label="Filter by channel">
						{CHANNELS.map(([value, label]) => (
							<button
								key={value}
								type="button"
								className="scam-filter-chip"
								aria-pressed={channel === value}
								onClick={() => setChannel(value)}
							>
								{label}
							</button>
						))}
					</div>
				</div>
				<p className="scam-privacy" role="status" aria-live="polite">
					Showing {filtered.length} of {SCAM_RECORDS.length} scam patterns.
				</p>
			</div>

			<div className="scam-library-grid">
				{filtered.map((record) => <RecordCard key={record.id} record={record} />)}
			</div>
			{filtered.length === 0 && (
				<p className="scam-card">No patterns match that search. Try a broader word, or browse all categories.</p>
			)}
		</div>
	);
}
