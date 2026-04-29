import { useEffect, useRef } from "react";

export function useHistoryRestore(callback: () => void, dependencies: unknown[] = []) {
	const callbackRef = useRef(callback);

	useEffect(() => {
		callbackRef.current = callback;
	}, [callback]);

	useEffect(() => {
		const runRefresh = () => {
			callbackRef.current();
		};

		const navigationEntry = performance.getEntriesByType("navigation")[0] as
			| PerformanceNavigationTiming
			| undefined;

		if (navigationEntry?.type === "back_forward") {
			runRefresh();
		}

		const handlePageShow = (event: PageTransitionEvent) => {
			if (event.persisted) {
				runRefresh();
			}
		};

		window.addEventListener("pageshow", handlePageShow);

		return () => {
			window.removeEventListener("pageshow", handlePageShow);
		};
	}, dependencies);
}