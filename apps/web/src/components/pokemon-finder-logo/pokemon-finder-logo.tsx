interface Props {
	className?: string;
}

export default function PokemonFinderLogo({ className }: Props) {
	return (
		<svg
			aria-hidden="true"
			className={className}
			data-logo="pokemon-finder"
			focusable="false"
			viewBox="0 0 64 64"
			xmlns="http://www.w3.org/2000/svg"
		>
			<circle
				cx="27"
				cy="27"
				fill="var(--card)"
				r="19"
				stroke="black"
				strokeWidth="5"
			/>
			<path d="M8 27a19 19 0 0 1 38 0H8Z" fill="var(--primary)" stroke="none" />
			<path d="M8 27h38" stroke="black" strokeWidth="5" />
			<circle
				cx="27"
				cy="27"
				fill="var(--warning)"
				r="7"
				stroke="black"
				strokeWidth="5"
			/>
			<path
				d="m41 41 14 14"
				stroke="black"
				strokeLinecap="round"
				strokeWidth="8"
			/>
		</svg>
	);
}
