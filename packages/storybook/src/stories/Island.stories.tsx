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
					<Text weight="semibold">Workspace · Main</Text>
					<Island>
						<IslandContent padding="3">
							<Stack gap="3">
								<Text>Project files · Default</Text>
								<Island>
									<IslandContent padding="3">Pending changes · Raised</IslandContent>
								</Island>
							</Stack>
						</IslandContent>
					</Island>
					<Island variant="inset">
						<IslandContent padding="3">Build output · Inset</IslandContent>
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
			<pre style={{ margin: 0, padding: "var(--cui-space-3)", background: "var(--cui-surface-inset)" }}>
				All checks passed
			</pre>
			<IslandContent as="footer" padding="3">
				<Text tone="muted">Finished just now</Text>
			</IslandContent>
		</Island>
	),
};
