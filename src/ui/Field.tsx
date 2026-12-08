import { type InputHTMLAttributes, type TextareaHTMLAttributes, useId } from "react";

const BOX =
	"w-full rounded-field bg-sheet-tint px-3.5 text-graphite type-body placeholder:text-graphite-3 shadow-[inset_0_-1.5px_0_var(--color-graphite-3)] outline-none focus:shadow-[inset_0_-2px_0_var(--color-mark)] focus-visible:outline-none";

interface Common {
	label: string;
	/** The robot's line this came from, such as "from line 13". */
	from?: string | undefined;
	hint?: string | undefined;
	tall?: boolean;
}

function Head({ id, label, from }: { id: string; label: string; from?: string | undefined }) {
	return (
		<div className="mb-2 flex items-baseline justify-between gap-3">
			<label htmlFor={id} className="text-[15px] leading-5 font-semibold text-graphite">
				{label}
			</label>
			{from && <span className="type-robot-ref text-dropout-ink">{from}</span>}
		</div>
	);
}

export function Field({ label, from, hint, tall, className = "", ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
	const id = useId();
	return (
		<div className={className}>
			<Head id={id} label={label} from={from} />
			<input id={id} className={`${BOX} ${tall ? "h-[50px]" : "h-12"}`} aria-describedby={hint ? `${id}-hint` : undefined} {...rest} />
			{hint && (
				<p id={`${id}-hint`} className="mt-2 text-[14px] leading-5 text-graphite-2">
					{hint}
				</p>
			)}
		</div>
	);
}

export function AreaField({ label, from, hint, className = "", rows = 4, ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
	const id = useId();
	return (
		<div className={className}>
			<Head id={id} label={label} from={from} />
			<textarea
				id={id}
				rows={rows}
				style={{ minHeight: `${rows * 25 + 26}px` }}
				className={`${BOX} block resize-y py-3 [field-sizing:content]`}
				aria-describedby={hint ? `${id}-hint` : undefined}
				{...rest}
			/>
			{hint && (
				<p id={`${id}-hint`} className="mt-2 text-[14px] leading-5 text-graphite-2">
					{hint}
				</p>
			)}
		</div>
	);
}
