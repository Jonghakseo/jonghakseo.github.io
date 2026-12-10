// Liquid Glass only where WebGL runs on a GPU.
//
// The kit draws its glass with WebGL2 (one context for all of it: engine.ts in the kit). Without a
// usable GPU a browser runs WebGL on the CPU (SwiftShader, llvmpipe). There the header's first
// glass frames hold the main thread for seconds (2 to 3 s on PageSpeed Insights' servers, 7 to 10 s
// under Lighthouse's mobile CPU slowdown), and every frame of a scroll after them is slow too. Such
// a browser is told there is no WebGL2, and the kit keeps the CSS look it shows in a browser without
// WebGL2 (docs/agents/glass.md).
//
// Imported for this effect by the islands that use the kit. Until the kit asks for its context,
// a request for WebGL2 is refused when it would run on the CPU: by the browser itself
// (failIfMajorPerformanceCaveat) when it fell back to software for want of a GPU, and by the
// renderer's name when software is what it was told to use. Then the browser's own getContext is
// put back.
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

if (typeof HTMLCanvasElement !== "undefined") {
	const prototype = HTMLCanvasElement.prototype;
	const getContext = prototype.getContext;
	prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: object) {
		if (type !== "webgl2") return getContext.call(this, type, options);
		prototype.getContext = getContext;
		const gl = getContext.call(this, type, {
			...options,
			failIfMajorPerformanceCaveat: true,
		}) as WebGL2RenderingContext | null;
		if (!gl) return null;
		const info = gl.getExtension("WEBGL_debug_renderer_info");
		if (!SOFTWARE.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))))
			return gl;
		gl.getExtension("WEBGL_lose_context")?.loseContext();
		return null;
	} as typeof getContext;
}
