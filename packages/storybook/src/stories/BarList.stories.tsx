import type { Meta, StoryObj } from "storybook-solidjs-vite";
import BasicDemo from "../../../docs-demos/src/demos/bar-list/basic";
import LeadingDemo from "../../../docs-demos/src/demos/bar-list/leading";

const meta = {
	title: "DesignSystem/BarList",
	component: BasicDemo,
} satisfies Meta<typeof BasicDemo>;
export default meta;

export const Basic: StoryObj<typeof meta> = {};
export const Leading: StoryObj<typeof meta> = { render: () => <LeadingDemo /> };
