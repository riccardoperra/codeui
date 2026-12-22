import type { Meta, StoryObj } from "storybook-solidjs-vite";
import BasicDemo from "../../../docs-demos/src/demos/segment-bar/basic";
import ColorsDemo from "../../../docs-demos/src/demos/segment-bar/colors";

const meta = {
	title: "DesignSystem/SegmentBar",
	component: BasicDemo,
} satisfies Meta<typeof BasicDemo>;
export default meta;

export const Basic: StoryObj<typeof meta> = {};
export const Colors: StoryObj<typeof meta> = { render: () => <ColorsDemo /> };
