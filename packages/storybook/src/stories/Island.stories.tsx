import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { Island, IslandContent, Stack, Text } from "@codeui/solid";

const meta = { title: "DesignSystem/Island", component: Island } satisfies Meta<typeof Island>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Nested: Story = {
	render: () => (
		<Island as="aside" aria-label="Workspace">
			<IslandContent>
				<Stack gap="3">
					<Text weight="semibold">Workspace</Text>
					<Island variant="inset">
						<IslandContent padding="3">Project files</IslandContent>
					</Island>
					<Island variant="raised">
						<IslandContent padding="3">Pending changes</IslandContent>
					</Island>
				</Stack>
			</IslandContent>
		</Island>
	),
};

export const MixedSpacing: Story = {
	render: () => (
		<Island>
			<IslandContent as="header">Build output</IslandContent>
			<pre style={{ margin: 0, padding: "var(--cui-space-3)", background: "var(--cui-surface-panel)" }}>
				All checks passed
			</pre>
			<IslandContent as="footer" padding="3">
				<Text tone="muted">Finished just now</Text>
			</IslandContent>
		</Island>
	),
};
