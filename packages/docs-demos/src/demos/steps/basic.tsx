import { Steps } from "@codeui/solid/steps";

export default function Demo() {
	return (
		<Steps
			items={[
				{ title: "Details", content: "Enter the export details." },
				{ title: "Review", content: "Review the export." },
			]}
			previousLabel="Back"
			nextLabel="Continue"
			completedContent="Export is ready."
		/>
	);
}
