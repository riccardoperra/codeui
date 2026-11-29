import { Button, Switch, TextField } from "@codeui/solid";

export default function FocusRing() {
	return (
		<>
			<TextField size="sm" label="Snippet name" placeholder="Untitled" />
			<Switch label="Show line numbers" />
			<Button variant="primary" size="sm">
				Export PNG
			</Button>
		</>
	);
}
