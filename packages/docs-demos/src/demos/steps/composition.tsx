import { Steps } from "@codeui/solid/steps";

export default function Demo() {
	return (
		<Steps
			linear
			items={[
				{ title: "Details", content: "Enter the export details." },
				{ title: "Review", content: "Review the export." },
			]}
			previousLabel="Back"
			nextLabel="Continue"
			completedContent={<p role="status">Export is ready.</p>}
		/>
	);
}
