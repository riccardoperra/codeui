import type { Meta, StoryObj } from "storybook-solidjs-vite";
import BasicDemo from "../../../docs-demos/src/demos/meter/basic";
import PartsDemo from "../../../docs-demos/src/demos/meter/anatomy";
import WarningDemo from "../../../docs-demos/src/demos/meter/composition";
import TargetDemo from "../../../docs-demos/src/demos/meter/target";

const meta = {
	title: "DesignSystem/Meter",
	component: BasicDemo,
} satisfies Meta<typeof BasicDemo>;
export default meta;

export const Basic: StoryObj<typeof meta> = {};
export const Parts: StoryObj<typeof meta> = { render: () => <PartsDemo /> };
export const Warning: StoryObj<typeof meta> = { render: () => <WarningDemo /> };
export const Target: StoryObj<typeof meta> = { render: () => <TargetDemo /> };
