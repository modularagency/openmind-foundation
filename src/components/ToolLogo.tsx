import { useEffect, useRef, useState } from "react";

interface Props {
	name: string;
	/** Hostname derived from the tool's URL, for example chatgpt.com. */
	domain: string;
}

type LogoState = "pending" | "icon" | "fallback";

function initialsOf(name: string): string {
	const words = name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2);
	const initials = words.map((word) => word.charAt(0).toUpperCase()).join("");
	return initials || "AI";
}

/**
 * Tool icon in a rounded Material badge. Favicons load from the tool's own
 * domain through Google's 128px service; anything missing, broken or smaller
 * than a real icon falls back to a neutral monogram, so no card ever shows a
 * broken image.
 */
export default function ToolLogo({ name, domain }: Props) {
	const [state, setState] = useState<LogoState>(domain ? "pending" : "fallback");
	const imageRef = useRef<HTMLImageElement>(null);
	const initials = initialsOf(name);
	const source = domain
		? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`
		: "";

	// A cached favicon can finish before hydration, in which case onLoad never
	// fires. Check the already-loaded image once on mount and settle the state.
	useEffect(() => {
		const image = imageRef.current;
		if (!image || state !== "pending") return;
		if (image.complete) {
			setState(image.naturalWidth > 16 ? "icon" : "fallback");
		}
	}, [state]);

	return (
		<span className={`tool-logo tool-logo--${state}`} aria-hidden="true">
			<span className="tool-logo__monogram">{initials}</span>
			{source && state !== "fallback" && (
				<img
					ref={imageRef}
					className="tool-logo__image"
					src={source}
					alt=""
					width={32}
					height={32}
					loading="lazy"
					decoding="async"
					onLoad={(event) => {
						setState(
							event.currentTarget.naturalWidth > 16 ? "icon" : "fallback",
						);
					}}
					onError={() => setState("fallback")}
				/>
			)}
		</span>
	);
}
