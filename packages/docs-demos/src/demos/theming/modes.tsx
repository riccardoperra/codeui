import { Button, Stack, Switch, TextField } from "@codeui/solid";
import { For } from "solid-js";

export default function ThemingModes() {
	return (
		<Stack class="docs-theme-preview" direction="row" justify="center" gap="3" wrap>
			<For each={["dark", "light"] as const}>
				{mode => (
					<Stack
						as="section"
						class="docs-theme-scope"
						gap="3"
						data-cui-theme={mode}
						aria-label={mode === "dark" ? "Dark mode" : "Light mode"}
					>
						<strong>{mode === "dark" ? "Dark mode" : "Light mode"}</strong>
						<TextField size="sm" label="Snippet name" placeholder="Untitled" />
						<Switch label="Show line numbers" defaultChecked />
						<div>
							<Button variant="primary" size="sm">
								Export PNG
							</Button>
						</div>
					</Stack>
				)}
			</For>
		</Stack>
	);
}
