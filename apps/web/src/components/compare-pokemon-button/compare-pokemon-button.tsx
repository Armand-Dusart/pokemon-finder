"use client";

import { Tooltip } from "@heroui/react";
import { cn } from "@pokemon-finder/ui/lib/utils";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconSword } from "nucleo-arcade";

type Props = {
	targetSlug: string;
	targetName: string;
	className?: string;
	onNavigate?: () => void;
};

function decodePathSegment(segment: string) {
	try {
		return decodeURIComponent(segment);
	} catch {
		return segment;
	}
}

export function getComparisonHref(
	pathname: string | null,
	targetSlug: string,
): Route {
	const targetSegment = encodeURIComponent(targetSlug);
	const detailMatch = pathname?.match(/^\/pokemon\/([^/]+)$/);

	if (!detailMatch) {
		return `/compare/${targetSegment}` as Route;
	}

	const currentSlug = decodePathSegment(detailMatch[1]);
	if (currentSlug === targetSlug) {
		return `/compare/${targetSegment}` as Route;
	}

	return `/compare/${encodeURIComponent(currentSlug)}/${targetSegment}` as Route;
}

export default function ComparePokemonButton({
	targetSlug,
	targetName,
	className,
	onNavigate,
}: Props) {
	const pathname = usePathname();
	const label = `Comparer ${targetName}`;

	return (
		<Tooltip>
			<Link
				aria-label={label}
				className={cn(
					"inline-flex size-11 shrink-0 items-center justify-center rounded-xl border-[3px] border-black bg-white shadow-[0_4px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-3 active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)] motion-reduce:transition-none",
					className,
				)}
				href={getComparisonHref(pathname, targetSlug)}
				onClick={onNavigate}
			>
				<IconSword aria-hidden="true" className="size-5" />
			</Link>
			<Tooltip.Content>{label}</Tooltip.Content>
		</Tooltip>
	);
}
