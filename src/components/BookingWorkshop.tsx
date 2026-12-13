import {
	useEffect,
	useMemo,
	useRef,
	useState,
	type KeyboardEvent,
	type SyntheticEvent,
} from "react";
import type {
	WorkshopLocation,
	WorkshopLocationId,
	WorkshopSession,
} from "../data/workshop-locations";
import { formatWorkshopPrice } from "../data/workshop-locations";
import "../styles/booking-workshop.css";

interface Props {
	locations: WorkshopLocation[];
	sessions: WorkshopSession[];
	initialLocation?: string;
	initialDate?: string;
}

interface Confirmation {
	name: string;
	email: string;
	reference: string;
	location: WorkshopLocation;
	session: WorkshopSession;
	tickets: number;
	total: number;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_TICKETS = 6;

const pad = (value: number) => String(value).padStart(2, "0");

const parseISO = (iso: string) => {
	const [year, month, day] = iso.split("-").map(Number);
	return new Date(year, month - 1, day);
};

const isoOf = (date: Date) =>
	`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const longDate = (iso: string) =>
	new Intl.DateTimeFormat("en-GB", {
		weekday: "long",
		day: "numeric",
		month: "long",
		year: "numeric",
	}).format(parseISO(iso));

const shortDate = (iso: string) =>
	new Intl.DateTimeFormat("en-GB", {
		weekday: "short",
		day: "numeric",
		month: "short",
	}).format(parseISO(iso));

const monthTitle = (year: number, month: number) =>
	new Intl.DateTimeFormat("en-GB", {
		month: "long",
		year: "numeric",
	}).format(new Date(year, month, 1));

const StripeMark = () => (
	<svg
		className="bw-stripe-mark"
		viewBox="0 0 24 24"
		width="18"
		height="18"
		aria-hidden="true"
		focusable="false"
	>
		<path
			fill="currentColor"
			d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z"
		/>
	</svg>
);

export default function BookingWorkshop({
	locations,
	sessions,
	initialLocation,
	initialDate,
}: Props) {
	const fallbackLocation =
		locations.find((location) => location.id === initialLocation) ??
		locations[0];

	/* Pick the first session before the first render, so the server output and
	   the hydrated client agree and the calendar never flashes an empty month. */
	const citySessions = sessions
		.filter((session) => session.locationId === fallbackLocation.id)
		.sort((a, b) =>
			`${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`),
		);
	const initialSession =
		citySessions.find((session) => session.date === initialDate) ??
		citySessions[0];
	const initialMonth = initialSession ? parseISO(initialSession.date) : new Date();

	const [locationId, setLocationId] = useState<WorkshopLocationId>(
		fallbackLocation.id,
	);
	const [selectedDate, setSelectedDate] = useState(initialSession?.date ?? "");
	const [selectedSessionId, setSelectedSessionId] = useState(
		initialSession?.id ?? "",
	);
	const [tickets, setTickets] = useState(1);
	const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
	const [viewMonth, setViewMonth] = useState({
		year: initialMonth.getFullYear(),
		month: initialMonth.getMonth(),
	});
	const [formError, setFormError] = useState("");
	const daysRef = useRef<HTMLDivElement>(null);
	const formRef = useRef<HTMLFormElement>(null);
	const confirmationRef = useRef<HTMLDivElement>(null);

	const location =
		locations.find((item) => item.id === locationId) ?? locations[0];

	const locationSessions = useMemo(
		() =>
			sessions
				.filter((session) => session.locationId === locationId)
				.sort((a, b) =>
					`${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`),
				),
		[sessions, locationId],
	);

	const sessionsByDate = useMemo(() => {
		const map = new Map<string, WorkshopSession[]>();
		for (const session of locationSessions) {
			const list = map.get(session.date) ?? [];
			list.push(session);
			map.set(session.date, list);
		}
		return map;
	}, [locationSessions]);

	const availableDates = useMemo(
		() => Array.from(sessionsByDate.keys()).sort(),
		[sessionsByDate],
	);

	const selectedSession =
		locationSessions.find((session) => session.id === selectedSessionId) ??
		sessionsByDate.get(selectedDate)?.[0] ??
		locationSessions[0];

	const selectedDaySessions = selectedDate
		? (sessionsByDate.get(selectedDate) ?? [])
		: [];

	const maxTickets = Math.max(
		1,
		Math.min(MAX_TICKETS, selectedSession?.spots ?? 1),
	);
	const ticketCount = Math.min(tickets, maxTickets);
	const total = (selectedSession?.price ?? 0) * ticketCount;

	useEffect(() => {
		if (!confirmation) return;
		confirmationRef.current?.focus();
	}, [confirmation]);

	useEffect(() => {
		const url = new URL(window.location.href);
		const validDate = sessions.some(
			(session) =>
				session.locationId === locationId &&
				session.date === url.searchParams.get("date"),
		);
		if (!validDate) url.searchParams.delete("date");
		if (url.searchParams.get("location") === locationId) {
			window.history.replaceState({}, "", url);
			return;
		}
		url.searchParams.set("location", locationId);
		window.history.replaceState({}, "", url);
	}, [locationId, sessions]);

	const chooseLocation = (next: WorkshopLocation) => {
		const first = sessions
			.filter((session) => session.locationId === next.id)
			.sort((a, b) =>
				`${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`),
			)[0];
		setLocationId(next.id);
		setConfirmation(null);
		setTickets(1);
		setFormError("");
		if (first) {
			setSelectedDate(first.date);
			setSelectedSessionId(first.id);
			const date = parseISO(first.date);
			setViewMonth({ year: date.getFullYear(), month: date.getMonth() });
		}
	};

	const chooseDate = (date: string) => {
		const first = sessionsByDate.get(date)?.[0];
		setSelectedDate(date);
		setSelectedSessionId(first?.id ?? "");
		setTickets((value) =>
			Math.min(value, first?.spots ?? MAX_TICKETS, MAX_TICKETS),
		);
		setConfirmation(null);
		setFormError("");
	};

	const months = useMemo(() => {
		if (availableDates.length === 0) return [];
		const unique = new Set(
			availableDates.map((date) =>
				`${parseISO(date).getFullYear()}-${parseISO(date).getMonth()}`,
			),
		);
		return Array.from(unique).sort();
	}, [availableDates]);

	const monthIndex = months.indexOf(
		`${viewMonth.year}-${viewMonth.month}`,
	);
	const canGoBack = monthIndex > 0;
	const canGoForward = monthIndex >= 0 && monthIndex < months.length - 1;

	const moveMonth = (direction: -1 | 1) => {
		const next = months[monthIndex + direction];
		if (!next) return;
		const [year, month] = next.split("-").map(Number);
		setViewMonth({ year, month });
	};

	const calendarCells = useMemo(() => {
		const firstOfMonth = new Date(viewMonth.year, viewMonth.month, 1);
		const startOffset = (firstOfMonth.getDay() + 6) % 7;
		const daysInMonth = new Date(
			viewMonth.year,
			viewMonth.month + 1,
			0,
		).getDate();
		const cells: Array<{ iso: string; day: number } | null> = Array.from(
			{ length: startOffset },
			() => null,
		);
		for (let day = 1; day <= daysInMonth; day += 1) {
			cells.push({
				iso: isoOf(new Date(viewMonth.year, viewMonth.month, day)),
				day,
			});
		}
		while (cells.length % 7 !== 0) cells.push(null);
		return cells;
	}, [viewMonth]);

	const dateKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
		const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"];
		if (!keys.includes(event.key)) return;
		event.preventDefault();
		const nodes = Array.from(
			daysRef.current?.querySelectorAll<HTMLButtonElement>("[data-bw-date]") ??
				[],
		);
		const index = nodes.indexOf(event.currentTarget);
		const delta =
			event.key === "ArrowRight"
				? 1
				: event.key === "ArrowLeft"
					? -1
					: event.key === "ArrowDown"
						? 7
						: -7;
		const next = nodes[Math.max(0, Math.min(nodes.length - 1, index + delta))];
		next?.focus();
	};

	const submitBooking = (event: SyntheticEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!selectedSession) return;
		const data = new FormData(event.currentTarget);
		const name = String(data.get("name") ?? "").trim();
		const email = String(data.get("email") ?? "").trim();
		if (!name || !email) {
			formRef.current?.reportValidity();
			return;
		}
		setFormError("");
		setConfirmation({
			name,
			email,
			reference: `OMF-${location.id.slice(0, 3).toUpperCase()}-${selectedSession.date
				.replace(/-/g, "")
				.slice(4)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
			location,
			session: selectedSession,
			tickets: ticketCount,
			total,
		});
	};

	const bookAnother = () => {
		setConfirmation(null);
		setTickets(1);
		formRef.current?.reset();
	};

	const previewNote =
		"Preview schedule: dates and venues are sample content while the 2027 programme is confirmed.";

	return (
		<section
			className="bw-card"
			id="booking"
			aria-labelledby="bw-title"
			data-booking-widget
		>
			<header className="bw-head">
				<p className="bw-eyebrow">Paid workshops</p>
				<h2 id="bw-title">Book a place</h2>
				<p className="bw-intro">
					Choose a city and a date, then add your details. The price includes
					the full session, handouts and tea.
				</p>
			</header>

			<div className="bw-tabs" role="group" aria-label="Choose a city">
				{locations.map((item) => (
					<button
						key={item.id}
						type="button"
						className="bw-tab"
						aria-pressed={item.id === locationId}
						onClick={() => chooseLocation(item)}
					>
						{item.city}
						<span className="bw-tab__price">
							{formatWorkshopPrice(item.price)}
						</span>
					</button>
				))}
			</div>

			<div className="bw-location">
				<p className="bw-location__city">
					{location.city} · {location.weekdayLabel}
				</p>
				<p className="bw-location__venue">
					{location.venue}, {location.venueArea}
				</p>
				<a className="bw-location__link" href={`/workshops/${location.id}`}>
					More about {location.city}
				</a>
			</div>

			<div className="bw-calendar" aria-label={`${location.city} workshop calendar`}>
				<div className="bw-calendar__head">
					<button
						type="button"
						className="bw-month"
						aria-label="Previous month"
						disabled={!canGoBack}
						onClick={() => moveMonth(-1)}
					>
						←
					</button>
					<p className="bw-calendar__month" aria-live="polite">
						{monthTitle(viewMonth.year, viewMonth.month)}
					</p>
					<button
						type="button"
						className="bw-month"
						aria-label="Next month"
						disabled={!canGoForward}
						onClick={() => moveMonth(1)}
					>
						→
					</button>
				</div>

				<div className="bw-weekdays" aria-hidden="true">
					{WEEKDAYS.map((day) => (
						<span key={day}>{day}</span>
					))}
				</div>

				<div
					className="bw-days"
					role="group"
					aria-label="Choose a workshop date"
					ref={daysRef}
				>
					{calendarCells.map((cell, index) => {
						if (!cell) {
							return <span key={`blank-${index}`} className="bw-day bw-day--blank" />;
						}
						const daySessions = sessionsByDate.get(cell.iso) ?? [];
						if (daySessions.length === 0) {
							return (
								<span key={cell.iso} className="bw-day bw-day--empty">
									{cell.day}
								</span>
							);
						}
						const isSelected = cell.iso === selectedDate;
						const spots = daySessions.reduce(
							(sum, session) => sum + session.spots,
							0,
						);
						return (
							<button
								key={cell.iso}
								type="button"
								data-bw-date
								className={
									isSelected ? "bw-day bw-day--selected" : "bw-day bw-day--available"
								}
								aria-pressed={isSelected}
								aria-label={`${longDate(cell.iso)}, ${daySessions.length} ${
									daySessions.length === 1 ? "time" : "times"
								} available, ${spots} places left`}
								onClick={() => chooseDate(cell.iso)}
								onKeyDown={dateKeyDown}
							>
								{cell.day}
							</button>
						);
					})}
				</div>
			</div>

			{selectedDate && (
				<div className="bw-times">
					<p className="bw-times__title">{shortDate(selectedDate)}</p>
					<div className="bw-times__list">
						{selectedDaySessions.map((session) => (
							<button
								key={session.id}
								type="button"
								className="bw-time"
								aria-pressed={session.id === selectedSession?.id}
								onClick={() => {
									setSelectedSessionId(session.id);
									setTickets((value) =>
										Math.min(value, session.spots, MAX_TICKETS),
									);
									setConfirmation(null);
								}}
							>
								<span>
									{session.start}–{session.end}
								</span>
								<span className="bw-time__spots">
									{session.spots} places left
								</span>
							</button>
						))}
					</div>
				</div>
			)}

			{confirmation ? (
				<div
					className="bw-confirmation"
					ref={confirmationRef}
					tabIndex={-1}
					role="status"
				>
					<p className="bw-eyebrow">Place held</p>
					<h3>We have your details, {confirmation.name.split(" ")[0]}.</h3>
					<p>
						Your place on the {confirmation.location.city} workshop is
						reserved. This preview does not take a payment. We will email{" "}
						<strong>{confirmation.email}</strong> when card payment opens.
					</p>
					<dl className="bw-summary">
						<div>
							<dt>Workshop</dt>
							<dd>{confirmation.location.city}</dd>
						</div>
						<div>
							<dt>Date</dt>
							<dd>{longDate(confirmation.session.date)}</dd>
						</div>
						<div>
							<dt>Time</dt>
							<dd>
								{confirmation.session.start}–{confirmation.session.end}
							</dd>
						</div>
						<div>
							<dt>Places</dt>
							<dd>{confirmation.tickets}</dd>
						</div>
						<div>
							<dt>Reference</dt>
							<dd>{confirmation.reference}</dd>
						</div>
						<div>
							<dt>Total</dt>
							<dd>{formatWorkshopPrice(confirmation.total)}</dd>
						</div>
					</dl>
					<button type="button" className="bw-secondary" onClick={bookAnother}>
						Book another place
					</button>
				</div>
			) : (
				<form
					ref={formRef}
					className="bw-form"
					onSubmit={submitBooking}
					onInvalid={() => setFormError("Please add your name and email.")}
				>
					<div className="bw-ticket">
						<div>
							<p className="bw-ticket__label">Places</p>
							<p className="bw-ticket__hint">
								{formatWorkshopPrice(selectedSession?.price ?? location.price)} per
								person
							</p>
						</div>
						<div className="bw-stepper">
							<button
								type="button"
								aria-label="One fewer place"
								onClick={() => setTickets((value) => Math.max(1, value - 1))}
								disabled={ticketCount <= 1}
							>
								−
							</button>
							<output aria-live="polite">{ticketCount}</output>
							<button
								type="button"
								aria-label="One more place"
								onClick={() =>
									setTickets((value) => Math.min(maxTickets, value + 1))
								}
								disabled={ticketCount >= maxTickets}
							>
								+
							</button>
						</div>
					</div>

					<div className="bw-fields">
						<div className="bw-field">
							<label htmlFor="bw-name">Full name</label>
							<input
								id="bw-name"
								name="name"
								type="text"
								autoComplete="name"
								required
								maxLength={120}
							/>
						</div>
						<div className="bw-field">
							<label htmlFor="bw-email">Email</label>
							<input
								id="bw-email"
								name="email"
								type="email"
								autoComplete="email"
								required
								maxLength={200}
							/>
						</div>
						<div className="bw-field">
							<label htmlFor="bw-notes">
								Accessibility or dietary notes (optional)
							</label>
							<textarea
								id="bw-notes"
								name="notes"
								rows={2}
								maxLength={500}
							/>
						</div>
					</div>

					<dl className="bw-summary">
						<div>
							<dt>Workshop</dt>
							<dd>
								{location.city} · {shortDate(selectedSession?.date ?? selectedDate)}
							</dd>
						</div>
						<div>
							<dt>Time</dt>
							<dd>
								{selectedSession
									? `${selectedSession.start}–${selectedSession.end}`
									: "Choose a time"}
							</dd>
						</div>
						<div>
							<dt>Venue</dt>
							<dd>{location.venue}</dd>
						</div>
						<div>
							<dt>
								{formatWorkshopPrice(selectedSession?.price ?? location.price)} ×{" "}
								{ticketCount} {ticketCount === 1 ? "place" : "places"}
							</dt>
							<dd>{formatWorkshopPrice(total)}</dd>
						</div>
						<div className="bw-summary__total">
							<dt>Total</dt>
							<dd aria-live="polite">{formatWorkshopPrice(total)}</dd>
						</div>
					</dl>

					{formError && <p className="bw-error">{formError}</p>}

					<button type="submit" className="bw-pay">
						<span className="bw-pay__label">
							<StripeMark />
							Pay &amp; book with Stripe
						</span>
						<span className="bw-pay__total">{formatWorkshopPrice(total)}</span>
					</button>

					<p className="bw-note">
						Card payments will be handled by Stripe. We never store card
						details. Until live keys are connected, submitting holds your place
						and we will email a payment link.
					</p>
				</form>
			)}

			<p className="bw-preview">{previewNote}</p>
		</section>
	);
}
