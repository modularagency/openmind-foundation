import type { ReactNode, SVGProps } from "react";

export type ForumIconName =
	| "search"
	| "close"
	| "bookmark"
	| "flag"
	| "helpful"
	| "reply"
	| "pin"
	| "check"
	| "location"
	| "plus"
	| "send"
	| "message";

interface Props extends Omit<SVGProps<SVGSVGElement>, "name"> {
	name: ForumIconName;
	size?: number;
}

const paths: Record<ForumIconName, ReactNode> = {
	search: (
		<>
			<circle cx="11" cy="11" r="6.5" />
			<path d="m16 16 4.5 4.5" />
		</>
	),
	close: <path d="M6 6l12 12M18 6 6 18" />,
	bookmark: <path d="M6.5 4.5h11v15l-5.5-3.8-5.5 3.8z" />,
	flag: (
		<>
			<path d="M5.5 21V4" />
			<path d="M5.5 5h11.2l-1.6 4 1.6 4H5.5" />
		</>
	),
	helpful: (
		<>
			<path d="M12 4.5 6 11h3.5v8h5v-8H18z" />
		</>
	),
	reply: (
		<>
			<path d="M9 9.5 4 14l5 4.5v-3h4.5a5 5 0 0 0 5-5V6" />
		</>
	),
	pin: (
		<>
			<path d="M9 3h6l-.8 6 3.8 3.8H6l3.8-3.8z" />
			<path d="M12 12.8V21" />
		</>
	),
	check: <path d="m5 12.5 4.5 4.5L19 7" />,
	location: (
		<>
			<path d="M12 21s6.5-5.6 6.5-10.5a6.5 6.5 0 0 0-13 0C5.5 15.4 12 21 12 21z" />
			<circle cx="12" cy="10.5" r="2.3" />
		</>
	),
	plus: <path d="M12 5v14M5 12h14" />,
	send: (
		<>
			<path d="M4 11.5 20 4l-7 16-2.4-6.1z" />
			<path d="M10.6 13.9 20 4" />
		</>
	),
	message: (
		<>
			<path d="M4 5.5h16v10H9l-5 4z" />
		</>
	),
};

export default function ForumIcon({ name, size = 18, ...rest }: Props) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
			{...rest}
		>
			{paths[name]}
		</svg>
	);
}
