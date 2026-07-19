import { describe, expect, test } from "bun:test";
import { Toast } from "@heroui/react";
import { Children, isValidElement } from "react";

import Providers from "./providers";

describe("Providers", () => {
	test("mounts the HeroUI toast provider", () => {
		const providerTree = Providers({
			children: <div>Application content</div>,
		});
		const providerChildren = Children.toArray(providerTree.props.children);

		const toastProviderCount = providerChildren.filter(
			(child) => isValidElement(child) && child.type === Toast.Provider,
		).length;

		expect(toastProviderCount).toBe(1);
	});
});
