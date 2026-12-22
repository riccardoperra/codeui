import type { Meta, StoryObj } from "storybook-solidjs-vite";
import BasicDemo from "../../../docs-demos/src/demos/tracker/basic";
import RunsDemo from "../../../docs-demos/src/demos/tracker/runs";

const meta = {
	title: "DesignSystem/Tracker",
	component: BasicDemo,
} satisfies Meta<typeof BasicDemo>;
export default meta;

export const Basic: StoryObj<typeof meta> = {};
export const Runs: StoryObj<typeof meta> = { render: () => <RunsDemo /> };
