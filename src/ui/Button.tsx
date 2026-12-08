import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
	icon?: LucideIcon;
	children: ReactNode;
	wide?: boolean;
}

/** The one black button on a screen. */
export function PrimaryButton({ icon: Icon, children, wide, className = "", type = "button", ...rest }: Props) {
	return (
		<button
			type={type}
			className={`inline-flex h-[52px] shrink-0 items-center justify-center gap-2.5 rounded-box bg-mark pr-[22px] pl-[18px] text-sheet type-button transition-colors hover:bg-graphite active:bg-graphite-2 disabled:bg-graphite-3 ${
				wide ? "w-full" : ""
			} ${className}`}
			{...rest}
		>
			{Icon && <Icon size={20} strokeWidth={1.75} aria-hidden="true" />}
			{children}
		</button>
	);
}

/** Every other action that needs a button. */
export function SecondaryButton({ icon: Icon, children, wide, className = "", type = "button", ...rest }: Props) {
	return (
		<button
			type={type}
			className={`inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-box border-[1.5px] border-mark bg-sheet px-5 text-mark type-button-2 transition-colors hover:bg-sheet-tint active:bg-dropout-line ${
				wide ? "w-full" : ""
			} ${className}`}
			{...rest}
		>
			{Icon && <Icon size={18} strokeWidth={1.75} aria-hidden="true" />}
			{children}
		</button>
	);
}

/** A link that does something on the page. */
export function LinkButton({ icon: Icon, children, className = "", type = "button", ...rest }: Props) {
	return (
		<button type={type} className={`link gap-2 ${className}`} {...rest}>
			{Icon && <Icon size={17} strokeWidth={1.75} aria-hidden="true" className="no-underline" />}
			<span>{children}</span>
		</button>
	);
}
