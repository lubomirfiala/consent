// assets/events.ts
function e() {
	let e = window;
	return e.dataLayer = e.dataLayer ?? [], e.dataLayer;
}
function t(t, n = {}) {
	try {
		e().push({
			...n,
			event: t
		});
	} catch {}
}
export { t as trackEvent };
