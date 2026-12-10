// The wallpapers load lazily (src/layouts/Base.astro): the page brings only its theme's. Once the
// page has loaded and the browser is idle, the other theme's is fetched too, so a theme switch
// shows it at once, as when both came with the page.
const idle = (task: () => void) =>
	"requestIdleCallback" in window ? requestIdleCallback(task) : setTimeout(task, 1000);

function fetchBoth() {
	idle(() => {
		for (const img of document.querySelectorAll<HTMLImageElement>(".wallpaper img"))
			img.loading = "eager";
	});
}

if (document.readyState === "complete") fetchBoth();
else window.addEventListener("load", fetchBoth, { once: true });
