import { useState } from "react";
import { plural } from "../lib/format";
import { LinkButton, SecondaryButton } from "../ui/Button";
import { AreaField } from "../ui/Field";
import { type Job, MIN_POSTING, newJob, termsOf } from "./job";

/** The optional home-screen step: paste a job posting before choosing the CV. */
export function JobStep({ job, onJob, desktop }: { job: Job | null; onJob: (job: Job | null) => void; desktop: boolean }) {
	const [open, setOpen] = useState(false);
	const [text, setText] = useState("");
	const ready = text.trim().length >= MIN_POSTING;
	const align = desktop ? "" : "justify-center text-center";

	if (job && !open) {
		const count = termsOf(job).length;
		return (
			<div className="space-y-2">
				<p className="type-body text-graphite">
					<strong className="font-semibold">Posting added.</strong>{" "}
					{count ? `It names ${plural(count, "skill, tool or qualification", "skills, tools or qualifications")}.` : "We'll compare it with your CV."}
				</p>
				<p className="flex flex-wrap gap-x-5 gap-y-1">
					<LinkButton
						onClick={() => {
							setText(job.posting);
							setOpen(true);
						}}
					>
						Change it
					</LinkButton>
					<LinkButton onClick={() => onJob(null)}>Remove it</LinkButton>
				</p>
			</div>
		);
	}

	if (!open) {
		return (
			<div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-graphite-2 ${align}`}>
				<span>Applying for a particular job?</span>
				<LinkButton onClick={() => setOpen(true)} className="font-semibold">
					Paste the job posting
				</LinkButton>
			</div>
		);
	}

	return (
		<form
			className="space-y-4"
			onSubmit={(e) => {
				e.preventDefault();
				if (!ready) return;
				onJob(job && text.trim() === job.posting ? job : newJob(text));
				setOpen(false);
				setText("");
			}}
		>
			<AreaField
				label="Job posting"
				rows={5}
				value={text}
				onChange={(e) => setText(e.target.value)}
				placeholder="Paste the whole posting, including what they're looking for."
				hint="We'll show which skills, tools and qualifications it names the robot can find in your CV."
			/>
			<div className="flex flex-wrap items-center gap-x-5 gap-y-2">
				<SecondaryButton type="submit" disabled={!ready} className="disabled:border-graphite-3 disabled:text-graphite-3">
					{job ? "Save the posting" : "Add the posting"}
				</SecondaryButton>
				<LinkButton
					onClick={() => {
						setOpen(false);
						setText("");
					}}
				>
					Cancel
				</LinkButton>
			</div>
		</form>
	);
}
