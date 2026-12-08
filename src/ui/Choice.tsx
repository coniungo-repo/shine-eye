import type { ReactNode } from "react";

/** A radio drawn as an answer-sheet bubble. The real input stays for keyboards and screen readers. */
export function Dot({ on }: { on: boolean }) {
	return on ? (
		<span aria-hidden="true" className="size-5 shrink-0 rounded-full bg-mark" />
	) : (
		<span aria-hidden="true" className="size-5 shrink-0 rounded-full border-[1.5px] border-dropout bg-sheet" />
	);
}

interface Option<T extends string> {
	value: T;
	label: string;
	note?: string;
}

/** Two big choices, like "Abroad or remote" and "In Nigeria". */
export function ChoiceCards<T extends string>({
	name,
	value,
	options,
	onChange,
	legend,
	stack,
}: {
	name: string;
	value: T;
	options: Option<T>[];
	onChange: (v: T) => void;
	legend: ReactNode;
	stack?: boolean;
}) {
	return (
		<fieldset>
			<legend className="contents">{legend}</legend>
			<div className={`grid gap-3 ${stack ? "grid-cols-1" : "grid-cols-2"}`}>
				{options.map((o) => {
					const on = o.value === value;
					return (
						<label
							key={o.value}
							className={`flex min-h-[78px] items-center gap-4 rounded-box bg-sheet px-[18px] py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-mark ${
								on ? "border-[1.5px] border-mark" : "border border-dropout-line hover:border-dropout"
							}`}
						>
							<input
								type="radio"
								name={name}
								value={o.value}
								checked={on}
								onChange={() => onChange(o.value)}
								className="sr-only"
							/>
							<Dot on={on} />
							<span>
								<span className="block text-[17px] leading-6 font-medium text-graphite">{o.label}</span>
								{o.note && <span className="block text-[14px] leading-[18px] text-graphite-2">{o.note}</span>}
							</span>
						</label>
					);
				})}
			</div>
		</fieldset>
	);
}

/** Small inline radios, for the file strip. */
export function InlineRadios<T extends string>({
	name,
	value,
	options,
	onChange,
	stack,
}: {
	name: string;
	value: T;
	options: Option<T>[];
	onChange: (v: T) => void;
	stack?: boolean;
}) {
	return (
		<div className={`flex ${stack ? "flex-col" : "flex-wrap items-center gap-x-5"}`}>
			{options.map((o) => {
				const on = o.value === value;
				return (
					<label
						key={o.value}
						className={`flex min-h-9 items-center gap-2.5 rounded-box text-[15px] leading-5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-mark ${
							on ? "font-semibold text-graphite" : "text-graphite-2 hover:text-graphite"
						}`}
					>
						<input type="radio" name={name} value={o.value} checked={on} onChange={() => onChange(o.value)} className="sr-only" />
						{on ? (
							<span aria-hidden="true" className="size-[18px] shrink-0 rounded-full bg-mark" />
						) : (
							<span aria-hidden="true" className="size-[18px] shrink-0 rounded-full border-[1.5px] border-dropout" />
						)}
						{o.label}
					</label>
				);
			})}
		</div>
	);
}

/** A two-way switch, like "What the robot saw / Your original". */
export function Switch<T extends string>({
	label,
	value,
	options,
	onChange,
	wide,
}: {
	label: string;
	value: T;
	options: { value: T; label: string }[];
	onChange: (v: T) => void;
	wide?: boolean;
}) {
	return (
		<div role="radiogroup" aria-label={label} className={`flex rounded-box border border-dropout-line bg-sheet p-[3px] ${wide ? "w-full" : ""}`}>
			{options.map((o) => {
				const on = o.value === value;
				return (
					<button
						key={o.value}
						type="button"
						role="radio"
						aria-checked={on}
						onClick={() => onChange(o.value)}
						className={`h-[34px] rounded-inset px-3.5 text-[14px] leading-5 transition-colors ${wide ? "flex-1" : ""} ${
							on ? "bg-graphite font-medium text-sheet" : "text-graphite-2 hover:text-graphite"
						}`}
					>
						{o.label}
					</button>
				);
			})}
		</div>
	);
}
