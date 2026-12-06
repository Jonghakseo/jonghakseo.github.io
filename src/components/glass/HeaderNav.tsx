import { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes } from "react";
import { TabBar } from "glisse";

interface Props {
	links: Array<{ title: string; path: string }>;
	/** The page the header was rendered for. */
	path: string;
}

/** "Blog" stays lit on a post, "Home" only on the home page. */
const section = (links: Props["links"], path: string) =>
	links.find((link) => (link.path === "/" ? path === "/" : path.startsWith(link.path)))?.path ??
	null;

const Path = createContext("/");

/** A tab's link. The lit tab is the current page only on that page itself: on a post, "Blog" is the current section. */
function TabLink({
	href,
	children,
	"aria-current": current,
	...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
	const path = useContext(Path);
	return (
		<a
			{...props}
			href={href}
			aria-current={current ? (href === path ? "page" : "true") : undefined}
		>
			{children}
		</a>
	);
}

/**
 * The site's menu as iOS 26's tab bar: the selection springs between the pages, follows a drag, and
 * lifts into a lens while held. The header persists across view transitions, so the selection is
 * kept in step with the address here.
 */
export default function HeaderNav({ links, path: rendered }: Props) {
	const [path, setPath] = useState(rendered);
	const [value, setValue] = useState(() => section(links, rendered));

	useEffect(() => {
		const sync = () => {
			setPath(window.location.pathname);
			setValue(section(links, window.location.pathname));
		};
		sync();
		document.addEventListener("astro:after-swap", sync);
		document.addEventListener("astro:page-load", sync);
		return () => {
			document.removeEventListener("astro:after-swap", sync);
			document.removeEventListener("astro:page-load", sync);
		};
	}, [links]);

	return (
		<Path.Provider value={path}>
			<TabBar
				className="header-nav"
				aria-label="Main menu"
				items={links.map((link) => ({ value: link.path, label: link.title, href: link.path }))}
				link={TabLink}
				value={value}
				// The lens stays where it was let go while the page it chose loads.
				onValueChange={setValue}
			/>
		</Path.Provider>
	);
}
