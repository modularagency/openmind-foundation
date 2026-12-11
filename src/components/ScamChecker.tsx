import { useEffect, useRef, useState } from "react";
import {
	SCAM_SCENARIOS,
	scoreAnswer,
	summarise,
	type ScamChoice,
	type ScamScenario,
} from "../lib/scam";

interface Props {
	scenarios?: ScamScenario[];
	compact?: boolean;
}

const CHANNEL_LABELS: Record<ScamScenario["channel"], string> = {
	text: "Text message",
	email: "Email",
	call: "Phone call",
};

export default function ScamChecker({
	scenarios = SCAM_SCENARIOS,
	compact = false,
}: Props) {
	const list = compact ? scenarios.slice(0, 1) : scenarios;
	const [index, setIndex] = useState(0);
	const [choice, setChoice] = useState<ScamChoice | null>(null);
	const [answers, setAnswers] = useState<boolean[]>([]);
	const panelRef = useRef<HTMLDivElement>(null);
	const hasInteracted = useRef(false);

	useEffect(() => {
		if (!hasInteracted.current) return;
		panelRef.current?.focus();
	}, [index, choice]);

	const current = list[index];
	if (!current) return null;

	const answered = choice !== null;
	const correct = answered ? scoreAnswer(current, choice) : false;
	const finished = !compact && answers.length === list.length;
	const summary = summarise(answers);

	const answer = (value: ScamChoice) => {
		hasInteracted.current = true;
		setChoice(value);
		setAnswers((previous) => [
			...previous.slice(0, index),
			scoreAnswer(current, value),
		]);
	};

	const next = () => {
		hasInteracted.current = true;
		setChoice(null);
		setIndex((previous) => previous + 1);
	};

	const restart = () => {
		hasInteracted.current = true;
		setChoice(null);
		setAnswers([]);
		setIndex(0);
	};

	return (
		<div className="scam">
			<div className="scam__head">
				<span className="scam__progress">
					{compact ? "Example message" : `Message ${index + 1} of ${list.length}`}
				</span>
				<span className="badge badge--quiet">{CHANNEL_LABELS[current.channel]}</span>
			</div>

			<div className="scam__phone" ref={panelRef} tabIndex={-1}>
				<p className="scam__from">{current.from}</p>
				<p className="scam__body">{current.body}</p>
			</div>

			{!answered ? (
				<div className="scam__choices">
					<button
						type="button"
						className="btn btn--outlined"
						onClick={() => answer("scam")}
					>
						Looks like a scam
					</button>
					<button
						type="button"
						className="btn btn--outlined"
						onClick={() => answer("genuine")}
					>
						Seems genuine
					</button>
				</div>
			) : (
				<div
					className={`scam__reveal ${correct ? "scam__reveal--right" : "scam__reveal--wrong"}`}
					role="status"
				>
					<p className="scam__verdict">
						{correct ? "You got it." : "Not quite."}{" "}
						{current.verdict === "scam"
							? "That one is a scam."
							: "That one is genuine."}
					</p>
					<ul className="scam__signs">
						{current.signs.map((sign) => (
							<li key={sign}>{sign}</li>
						))}
					</ul>
					<p className="scam__action">
						<strong>What to do:</strong> {current.action}
					</p>

					{compact ? (
						<a className="btn btn--tonal" href="/scam-checker">
							Try all four
						</a>
					) : index + 1 < list.length ? (
						<button type="button" className="btn btn--filled" onClick={next}>
							Next message
						</button>
					) : (
						<div className="scam__result">
							<p>{summary.message}</p>
							<button type="button" className="btn btn--tonal" onClick={restart}>
								Start again
							</button>
						</div>
					)}
				</div>
			)}

			{!compact && !finished && (
				<p className="scam__note">
					There is no score to lose. The point is the habit.
				</p>
			)}
		</div>
	);
}
