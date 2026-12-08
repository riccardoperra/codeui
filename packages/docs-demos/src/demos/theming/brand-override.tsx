import { Button, Stack, Switch } from "@codeui/solid";
import { For } from "solid-js";
import "./brand-override.css";

export default function ThemingBrandOverride() {
	return (
		<Stack
			class="docs-theme-preview docs-brand"
			direction="row"
			justify="center"
			gap="3"
			wrap
		>
			<For each={["dark", "light"] as const}>
				{mode => (
					<Stack class="docs-theme-scope" data-cui-theme={mode} gap="3">
						<strong>{mode === "dark" ? "Dark mode" : "Light mode"}</strong>
						<Switch label="Show line numbers" defaultChecked />
						<Stack direction="row" wrap>
							<Button variant="primary" size="sm">
								Export PNG
							</Button>
							<Button variant="negative" size="sm" class="delete-snippet">
								Delete snippet
							</Button>
						</Stack>
					</Stack>
				)}
			</For>
		</Stack>
	);
}
