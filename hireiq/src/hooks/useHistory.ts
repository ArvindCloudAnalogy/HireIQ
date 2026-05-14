"use client";

import { useRouter } from "next/navigation";

export function useHistory() {
	const router = useRouter();

	return {
		push: router.push,
		replace: router.replace,
		back: router.back,
		forward: router.forward,
		refresh: router.refresh,
	};
}
