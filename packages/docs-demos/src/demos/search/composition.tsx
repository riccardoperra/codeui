import { Search } from "@codeui/solid/search";
import { createSignal } from "solid-js";

const projects = ["Atlas", "Blueprint", "Studio"];

export default function Demo() {
	const [query, setQuery] = createSignal("");
	return (
		<Search
			label="Find a project"
			debounceOptionsMillisecond={150}
			options={projects.filter(project =>
				project.toLowerCase().includes(query().toLowerCase()),
			)}
			onInputChange={setQuery}
			placeholder="Project name"
			noResult="No matching projects"
		/>
	);
}
