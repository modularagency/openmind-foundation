import { useEffect, useRef, useState } from "react";

interface Props {
	name: string;
	/** Hostname derived from the tool's URL, for example chatgpt.com. */
	domain: string;
}

type LogoState = "pending" | "icon" | "fallback";

/**
 * Marks we ship ourselves because the published favicon sits on an opaque
 * square. Paths are served from public/ and keep their own transparent alpha.
 */
const LOCAL_MARKS: Record<string, string> = {
	"notebook.google.com": "/images/tools/google-notebook.png",
};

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
 * broken image. Andromeda is our own helper, so it uses the same speech-bubble
 * mark as the chat launcher instead of a site favicon. Domains listed in
 * LOCAL_MARKS use a bundled transparent asset so no white backing shows.
 */
export default function ToolLogo({ name, domain }: Props) {
	const [state, setState] = useState<LogoState>(domain ? "pending" : "fallback");
	const imageRef = useRef<HTMLImageElement>(null);
	const initials = initialsOf(name);
	const isAndromeda = name.trim().toLowerCase() === "andromeda";
	const localMark = LOCAL_MARKS[domain];
	const resolved: LogoState = isAndromeda || localMark ? "icon" : state;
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
		<span className={`tool-logo tool-logo--${resolved}`} aria-hidden="true">
			<span className="tool-logo__monogram">{initials}</span>
			{isAndromeda ? (
				<svg
					className="tool-logo__image tool-logo__mark"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth={1.8}
					strokeLinecap="round"
					strokeLinejoin="round"
					focusable="false"
				>
					<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z" />
					<path d="M8 11h.01M12 11h.01M16 11h.01" />
				</svg>
			) : localMark ? (
				<img
					className="tool-logo__image"
					src={localMark}
					alt=""
					width={32}
					height={32}
					loading="lazy"
					decoding="async"
				/>
			) : (
				source &&
				state !== "fallback" && (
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
				)
			)}
		</span>
	);
}
