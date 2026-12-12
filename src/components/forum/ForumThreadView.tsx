import { useEffect, useRef, useState } from "react";
import type { SyntheticEvent } from "react";
import ForumIcon from "./ForumIcon";
import {
	areaName,
	categoryTitle,
	type ForumReply,
	type ForumThread,
} from "../../data/forum";

interface Props {
	thread: ForumThread;
	onClose?: () => void;
}

const initials = (name: string) =>
	name
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("");

export default function ForumThreadView({ thread, onClose }: Props) {
	const [helpful, setHelpful] = useState(false);
	const [bookmarked, setBookmarked] = useState(false);
	const [following, setFollowing] = useState(false);
	const [reported, setReported] = useState(false);
	const [replies, setReplies] = useState<ForumReply[]>(thread.replies);
	const [replyHelpful, setReplyHelpful] = useState<Set<number>>(new Set());
	const [draft, setDraft] = useState("");
	const [posted, setPosted] = useState(false);
	const closeRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (onClose) closeRef.current?.focus();
	}, [onClose]);

	const helpfulCount = thread.helpful + (helpful ? 1 : 0);
	const replyWord = replies.length === 1 ? "reply" : "replies";

	const toggleReplyHelpful = (index: number) => {
		setReplyHelpful((previous) => {
			const next = new Set(previous);
			if (next.has(index)) next.delete(index);
			else next.add(index);
			return next;
		});
	};

	const submitReply = (event: SyntheticEvent<HTMLFormElement>) => {
		event.preventDefault();
		const content = draft.trim();
		if (!content) return;
		setReplies((previous) => [
			...previous,
			{
				author: "You",
				role: "Member",
				time: "Just now",
				content,
				helpful: 0,
			},
		]);
		setDraft("");
		setPosted(true);
	};

	return (
		<article className="forum-thread-view">
			<div className="forum-thread-view__bar">
				<p className="forum-thread-view__where">
					<ForumIcon name="location" size={16} />
					<span>{areaName(thread.area)}</span>
					<span>{thread.venue}</span>
				</p>
				{onClose && (
					<button
						ref={closeRef}
						type="button"
						className="forum-thread-view__close"
						onClick={onClose}
						aria-label="Close discussion"
					>
						<ForumIcon name="close" size={20} />
					</button>
				)}
			</div>

			<header className="forum-thread-view__head">
				<div className="forum-tagrow">
					<span className="forum-topic-pill">
						{categoryTitle(thread.topic)}
					</span>
					{thread.pinned && (
						<span className="forum-state forum-state--pinned">
							<ForumIcon name="pin" size={13} />
							Pinned
						</span>
					)}
					{thread.solved && (
						<span className="forum-state forum-state--solved">
							<ForumIcon name="check" size={13} />
							Answered
						</span>
					)}
				</div>

				<h1 className="forum-thread-view__title">{thread.title}</h1>

				<p className="forum-thread-view__meta">
					Started by <span>{thread.author}</span>, {thread.role},{" "}
					{thread.createdAt}, {replies.length} {replyWord}
				</p>

				<div className="forum-thread-view__actions">
					<button
						type="button"
						className="forum-action-pill"
						aria-pressed={helpful}
						onClick={() => setHelpful((value) => !value)}
					>
						<ForumIcon name="helpful" size={16} />
						Helpful {helpfulCount}
					</button>
					<button
						type="button"
						className="forum-action-pill"
						aria-pressed={bookmarked}
						onClick={() => setBookmarked((value) => !value)}
					>
						<ForumIcon name="bookmark" size={16} />
						{bookmarked ? "Saved" : "Save"}
					</button>
					<button
						type="button"
						className="forum-action-pill"
						aria-pressed={following}
						onClick={() => setFollowing((value) => !value)}
					>
						<ForumIcon name="message" size={16} />
						{following ? "Following" : "Follow"}
					</button>
					<button
						type="button"
						className="forum-action-pill forum-action-pill--quiet"
						aria-pressed={reported}
						onClick={() => setReported((value) => !value)}
					>
						<ForumIcon name="flag" size={16} />
						{reported ? "Reported" : "Report"}
					</button>
				</div>
			</header>

			<div className="forum-thread-view__body">
				<p>{thread.body}</p>
			</div>

			<section className="forum-replies" aria-label="Replies">
				<header className="forum-replies__head">
					<h2>
						{replies.length} {replyWord}
					</h2>
					<p>Oldest first, so the conversation reads in order.</p>
				</header>

				{replies.length === 0 && (
					<p className="forum-replies__empty">
						No replies yet. If you have tried something similar, a short note
						would help the next person.
					</p>
				)}

				<ol className="forum-replies__list">
					{replies.map((reply, index) => (
						<li key={`${reply.author}-${index}`} className="forum-reply">
							<header className="forum-reply__head">
								<span className="forum-avatar" aria-hidden="true">
									{initials(reply.author)}
								</span>
								<div className="forum-reply__who">
									<span className="forum-reply__author">{reply.author}</span>
									<span className="forum-reply__role">{reply.role}</span>
								</div>
								<span className="forum-reply__time">{reply.time}</span>
							</header>
							<p>{reply.content}</p>
							<footer className="forum-reply__foot">
								<button
									type="button"
									className="forum-helpful"
									aria-pressed={replyHelpful.has(index)}
									onClick={() => toggleReplyHelpful(index)}
								>
									<ForumIcon name="helpful" size={14} />
									Helpful {reply.helpful + (replyHelpful.has(index) ? 1 : 0)}
								</button>
							</footer>
						</li>
					))}
				</ol>
			</section>

			<form className="forum-reply-composer" onSubmit={submitReply}>
				<h2>Post a reply</h2>
				<p className="forum-reply-composer__note">
					Keep names, addresses, passwords and bank details out of posts. A
					first name and the rough area are plenty.
				</p>
				<label className="forum-field">
					<span>Your reply</span>
					<textarea
						value={draft}
						onChange={(event) => setDraft(event.target.value)}
						rows={4}
						placeholder="Add something helpful, or ask a follow-up question."
					/>
				</label>
				<div className="forum-reply-composer__foot">
					{posted && (
						<p className="forum-reply-composer__sent" role="status">
							Your reply is added to this preview.
						</p>
					)}
					<button
						type="submit"
						className="btn btn--filled"
						disabled={!draft.trim()}
					>
						<ForumIcon name="reply" size={16} />
						Post reply
					</button>
				</div>
			</form>
		</article>
	);
}
