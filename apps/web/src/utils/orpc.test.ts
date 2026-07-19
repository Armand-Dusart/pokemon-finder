import { afterEach, describe, expect, test } from "bun:test";
import { toast } from "@heroui/react";

import { createQueryClient } from "./orpc";

describe("createQueryClient", () => {
	afterEach(() => {
		toast.clear();
	});

	test("enqueues a danger toast whose retry action invalidates a failed query", async () => {
		const queryClient = createQueryClient();
		const queryKey = ["query-error-toast"];

		await expect(
			queryClient.fetchQuery({
				queryKey,
				queryFn: () => Promise.reject(new Error("Network unavailable")),
				retry: false,
			}),
		).rejects.toThrow("Network unavailable");

		const queuedToast = toast.getQueue().visibleToasts[0];
		expect(queuedToast?.content).toMatchObject({
			title: "Error: Network unavailable",
			variant: "danger",
			actionProps: {
				children: "retry",
			},
		});

		queuedToast?.content.actionProps?.onPress?.(undefined as never);

		expect(
			queryClient.getQueryCache().find({ queryKey })?.state.isInvalidated,
		).toBe(true);
	});
});
