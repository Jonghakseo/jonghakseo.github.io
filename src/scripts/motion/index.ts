/**
 * The motion of what stands beside the site's Liquid Glass: panels that answer a press like gel
 * (jelly.ts), light that follows the pointer (light.ts), a header that condenses as the page scrolls
 * (header.ts), and a post card that becomes its article's heading (morph.ts). (The glass itself, the
 * header's buttons and its tab bar's lens, is Liquid Glass UI's and moves by its own springs: see
 * src/components/glass/HeaderBar.tsx.)
 *
 * Whatever can be is left to CSS (src/styles/jelly.css, motion.css), which runs it off this thread:
 * a press and its release, the header's spring. Script drives a spring only for a mouse's drag, on
 * `scale` and `translate`, in one animation frame loop that stops when every spring is at rest
 * (springs.ts). With `prefers-reduced-motion`, panels keep their light and colour changes and stop
 * moving.
 *
 * Loaded once from Base.astro. The listeners are on the document, so they outlive page swaps; what
 * the router's page swap does to them is in persist.ts.
 */
import "./light";
import "./jelly";
import "./header";
import "./morph";
import "./persist";
