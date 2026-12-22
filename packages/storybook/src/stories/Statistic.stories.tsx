import type { Meta, StoryObj } from "storybook-solidjs-vite";
import BasicDemo from "../../../docs-demos/src/demos/statistic/basic";
import PartsDemo from "../../../docs-demos/src/demos/statistic/anatomy";
import DangerDemo from "../../../docs-demos/src/demos/statistic/composition";
import SizesDemo from "../../../docs-demos/src/demos/statistic/sizes";
import TilesDemo from "../../../docs-demos/src/demos/statistic/group";
import PlainDemo from "../../../docs-demos/src/demos/statistic/plain";

const meta = {
	title: "DesignSystem/Statistic",
	component: BasicDemo,
} satisfies Meta<typeof BasicDemo>;
export default meta;

export const Basic: StoryObj<typeof meta> = {};
export const Parts: StoryObj<typeof meta> = { render: () => <PartsDemo /> };
export const Danger: StoryObj<typeof meta> = { render: () => <DangerDemo /> };
export const Sizes: StoryObj<typeof meta> = { render: () => <SizesDemo /> };
export const Tiles: StoryObj<typeof meta> = { render: () => <TilesDemo /> };
export const Plain: StoryObj<typeof meta> = { render: () => <PlainDemo /> };
