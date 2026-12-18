import type { ScamChatResponse, ScamChatSource } from "../../lib/scam-chat";

export interface ScamChatTurn {
	id: number;
	message: string;
	status: "loading" | "ready" | "error";
	stage: number;
	sensitiveRedacted: boolean;
	response?: ScamChatResponse;
	error?: string;
}

export const SCAM_CHAT_STAGES = [
	"Reading your message carefully",
	"Checking trusted UK advisories",
	"Preparing calm next steps",
];

function formatDate(iso: string): string {
	const date = new Date(`${iso}T00:00:00Z`);
	if (Number.isNaN(date.getTime())) return iso;
	return new Intl.DateTimeFormat("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(date);
}

function StatusStages({ stage }: { stage: number }) {
	const activeStage = Math.min(Math.max(stage, 0), SCAM_CHAT_STAGES.length - 1);
	return (
		<div className="scam-chat__status" role="status" aria-live="polite">
			<p className="scam-chat__status-current">
				<span className="scam-chat__spinner" aria-hidden="true" />
				{SCAM_CHAT_STAGES[activeStage]}…
			</p>
			<ol className="scam-chat__stages">
				{SCAM_CHAT_STAGES.map((label, index) => {
					const state = index < activeStage ? "done" : index === activeStage ? "active" : "todo";
					return (
						<li key={label} className={`scam-chat__stage scam-chat__stage--${state}`}>
							<span className="scam-chat__stage-mark" aria-hidden="true">
								{state === "done" ? "✓" : ""}
							</span>
							<span>{label}</span>
						</li>
					);
				})}
			</ol>
		</div>
	);
}

function EscalationCard({
	title,
	steps,
	active,
	reasons,
}: {
	title: string;
	steps: string[];
	active: boolean;
	reasons: ScamChatResponse["guidance"]["escalation_reasons"];
}) {
	return (
		<aside
			className={`scam-chat__escalation${active ? " scam-chat__escalation--active" : ""}`}
			aria-label="Escalation path"
		>
			<h4>{title}</h4>
			{active && reasons.length > 0 && (
				<p className="scam-chat__escalation-reason">
					{reasons.includes("financial-loss") && reasons.includes("coercion")
						? "Because money may be moving and you may feel unsafe, start with these steps."
						: reasons.includes("financial-loss")
							? "Because money may already have moved, start with these steps."
							: "Because you may feel pressured or unsafe, start with these steps."}
				</p>
			)}
			<div className="scam-chat__escalation-body">
				{steps.map((step) => (
					<p key={step}>{step}</p>
				))}
			</div>
		</aside>
	);
}

function SourceItem({ source }: { source: ScamChatSource }) {
	return (
		<div className="scam-chat__source">
			<a
				className="scam-chat__source-link"
				href={source.official_url}
				target="_blank"
				rel="noopener noreferrer"
			>
				{source.source_org}
				<span aria-hidden="true"> ↗</span>
			</a>
			<p className="scam-chat__source-topic">
				{source.topic} · {source.jurisdiction}
			</p>
			<p className="scam-chat__source-dates">
				Last reviewed {formatDate(source.reviewed_at)} · Advisory effective{" "}
				{formatDate(source.effective_date)}
			</p>
		</div>
	);
}

function ResponseView({ response }: { response: ScamChatResponse }) {
	const { guidance, sources } = response;
	const fallback = response.status === "fallback";
	const lastReviewed = sources[0]?.reviewed_at ?? guidance.source?.reviewed_at;
	return (
		<div
			className={`scam-chat__response scam-chat__response--${response.status}`}
			aria-label={fallback ? "General guidance" : "Source-grounded guidance"}
		>
			<div className="scam-chat__response-head">
				<span className={`scam-chat__badge${fallback ? " scam-chat__badge--fallback" : ""}`}>
					{fallback ? "General guidance — no exact advisory match" : "Matched a trusted UK advisory"}
				</span>
				{lastReviewed && (
					<span className="scam-chat__reviewed">
						Reviewed {formatDate(lastReviewed)}
					</span>
				)}
			</div>

			<div className="scam-chat__intro">
				<h3 className="scam-chat__topic">{guidance.topic}</h3>
				<p className="scam-chat__summary">{guidance.summary}</p>
			</div>

			{guidance.escalation_active && (
				<EscalationCard
					title={guidance.escalation_title}
					steps={guidance.escalation_steps}
					active
					reasons={guidance.escalation_reasons}
				/>
			)}

			<section className="scam-chat__steps" aria-label="Recommended steps">
				<h4>{fallback ? "Safe general steps" : "Do this first"}</h4>
				<ol>
					{guidance.action_steps.map((step) => (
						<li key={step}>
							<span>{step}</span>
						</li>
					))}
				</ol>
			</section>

			{!guidance.escalation_active && (
				<EscalationCard
					title={guidance.escalation_title}
					steps={guidance.escalation_steps}
					active={false}
					reasons={guidance.escalation_reasons}
				/>
			)}

			<section className="scam-chat__sources" aria-label="Sources and review dates">
				<h4>{fallback ? "Trusted starting points" : "Source and review"}</h4>
				{fallback && (
					<p className="scam-chat__fallback-note">
						No single knowledge-base entry matched closely enough to give specific advice.
						These are trusted general starting points, or you can{" "}
						<a href="/scam-checker/scam-library">browse the scam library</a>.
					</p>
				)}
				<ul className="scam-chat__source-list">
					{sources.map((source) => (
						<li key={`${source.official_url}-${source.topic}`}>
							<SourceItem source={source} />
						</li>
					))}
				</ul>
				<p className="scam-chat__meta">
					Knowledge base v{response.version} · schema v{response.schema_version} ·
					instructions v{response.instructions_version}
				</p>
			</section>
		</div>
	);
}

interface ScamChatPanelProps {
	turns: ScamChatTurn[];
	onRetry: (turn: ScamChatTurn) => void;
	onReset: () => void;
}

export default function ScamChatPanel({ turns, onRetry, onReset }: ScamChatPanelProps) {
	if (turns.length === 0) return null;

	return (
		<section className="scam-chat" aria-labelledby="scam-chat-title">
			<div className="scam-chat__head">
				<div>
					<p className="scam-eyebrow">Grounded triage</p>
					<h2 id="scam-chat-title">What we can check next</h2>
				</div>
				<button type="button" className="scam-chat__reset" onClick={onReset}>
					Start again
				</button>
			</div>

			<div className="scam-chat__thread" role="log" aria-live="polite" aria-relevant="additions text">
				{turns.map((turn) => (
					<article key={turn.id} className="scam-chat__turn">
						<div className="scam-chat__user">
							<span className="scam-chat__label">You asked</span>
							<p>{turn.message}</p>
							{turn.sensitiveRedacted && (
								<p className="scam-chat__redaction" role="status">
									Some sensitive details were removed before checking. Please do not share
									passwords, PINs or one-time codes.
								</p>
							)}
						</div>

						<div className="scam-chat__assistant">
							<p className="scam-chat__privacy">
								<svg
									width="16"
									height="16"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.8"
									strokeLinecap="round"
									strokeLinejoin="round"
									aria-hidden="true"
								>
									<rect x="5" y="10" width="14" height="10" rx="2" />
									<path d="M8 10V7a4 4 0 0 1 8 0v3" />
								</svg>
								<span>
									Privacy reminder: do not enter passwords, PINs or one-time codes. Your
									message is used only to find guidance and is not stored.
								</span>
							</p>

							{turn.status === "loading" && <StatusStages stage={turn.stage} />}

							{turn.status === "error" && (
								<div className="scam-chat__error" role="alert">
									<p>
										We could not fetch guidance just now.{" "}
										{turn.error ?? "Check your connection and try again."}
									</p>
									<div className="scam-chat__actions">
										<button
											type="button"
											className="scam-btn scam-btn--primary"
											onClick={() => onRetry(turn)}
										>
											Try again
										</button>
										<button type="button" className="scam-btn" onClick={onReset}>
											Start again
										</button>
									</div>
								</div>
							)}

							{turn.status === "ready" && turn.response && (
								<ResponseView response={turn.response} />
							)}
						</div>
					</article>
				))}
			</div>
		</section>
	);
}
