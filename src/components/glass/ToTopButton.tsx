import { Button } from "glisse";
import { ArrowUpIcon } from "./icons";

export default function ToTopButton() {
	return (
		<Button
			size="lg"
			icon={<ArrowUpIcon />}
			aria-label="Back to Top"
			onClick={() => document.documentElement.scrollTo({ top: 0, behavior: "smooth" })}
		/>
	);
}
