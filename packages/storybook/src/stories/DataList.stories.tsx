import type { Meta, StoryObj } from "storybook-solidjs-vite";
import BasicDemo from "../../../docs-demos/src/demos/data-list/basic";
import ColumnsDemo from "../../../docs-demos/src/demos/data-list/columns";

const meta = {
	title: "DesignSystem/DataList",
	component: BasicDemo,
} satisfies Meta<typeof BasicDemo>;
export default meta;

export const Basic: StoryObj<typeof meta> = {};
export const Columns: StoryObj<typeof meta> = { render: () => <ColumnsDemo /> };
