import { useEffect, useMemo, useRef, useState } from "react";
import { analyseMessage } from "../lib/scam-analysis";

const SAMPLES: Record<string, string> = {
	payment:
		"URGENT: Your bank account is suspended. A payment of £480 is pending. Confirm your details here: http://secure-bank-verify.co/confirm",
	impersonation:
		"Hi, this is Microsoft Support. We detected a virus on your PC. Call 0800 123 4567 and have your card ready.",
	phishing:
		"Your parcel is held at our depot. Pay the £1.45 redelivery fee within 24 hours: https://royalmail-redelivery.top/pay",
	voice:
		"Hi Mum, I've lost my phone, this is my new number. I need £900 for a deposit today. Please send it by bank transfer and don't call, I'm in a meeting.",
};

export default function ScamTextChecker() {
	const [text, setText] = useState("");
	const areaRef = useRef<HTMLTextAreaElement>(null);

	useEffect(() => {
		const onExample = (event: Event) => {
			const id = (event as CustomEvent<{ id?: string }>).detail?.id;
			const sample = id ? SAMPLES[id] : undefined;
			if (!sample) return;
			setText(sample);
			areaRef.current?.focus();
		};

		window.addEventListener("scam:example", onExample);
		return () => window.removeEventListener("scam:example", onExample);
	}, []);

	const analysis = useMemo(
		() => (text.trim().length >= 8 ? analyseMessage(text) : null),
		[text],
	);

	const clear = () => {
		setText("");
		areaRef.current?.focus();
	};

	return (
		<div className="scam-text">
			<label className="scam-text__field" htmlFor="scam-message">
				<span>Paste the message, email or link</span>
				<textarea
					ref={areaRef}
					id="scam-message"
					value={text}
					onChange={(event) => setText(event.currentTarget.value)}
					rows={5}
					placeholder="Paste the whole thing, including the sender and any link."
				/>
			</label>

			<div className="scam-text__result" aria-live="polite">
				{!analysis ? (
					<p className="scam-text__idle">
						The check runs in this page, so nothing is sent anywhere. Paste at
						least a line and the signs appear as you type.
					</p>
				) : (
					<>
						<p className={`scam-text__risk scam-text__risk--${analysis.risk}`}>
							{analysis.summary}
						</p>

						<div className="scam-text__cols">
							<div className="scam-text__col">
								<h3>What stands out</h3>
								{analysis.flags.length > 0 ? (
									<ul>
										{analysis.flags.map((flag) => (
											<li key={flag.id} className="scam-text__flag">
												<strong>{flag.title}</strong>
												<span>{flag.detail}</span>
											</li>
										))}
									</ul>
								) : (
									<p className="scam-text__none">
										No specific pattern matched. That is not a guarantee, so
										still check through a channel you trust.
									</p>
								)}
							</div>

							<div className="scam-text__col">
								<h3>Verify independently</h3>
								<ul>
									{analysis.verify.map((step) => (
										<li key={step}>{step}</li>
									))}
								</ul>
							</div>

							<div className="scam-text__col">
								<h3>Safer next steps</h3>
								<ul>
									{analysis.next.map((step) => (
										<li key={step}>{step}</li>
									))}
								</ul>
							</div>
						</div>
					</>
				)}
			</div>

			{text.length > 0 && (
				<button className="btn btn--tonal scam-text__clear" type="button" onClick={clear}>
					Start again
				</button>
			)}
		</div>
	);
}
