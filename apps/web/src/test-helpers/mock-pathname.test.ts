import { mock } from "bun:test";

let pathname: string | null = null;

mock.module("next/navigation", () => ({
	usePathname: () => pathname,
}));

export function setMockPathname(nextPathname: string | null) {
	pathname = nextPathname;
}
