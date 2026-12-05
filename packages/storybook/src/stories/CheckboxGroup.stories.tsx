import type { Meta, StoryObj } from "storybook-solidjs-vite";
import Demo from "../../../docs-demos/src/demos/checkbox-group/basic";

const meta = { title: "DesignSystem/CheckboxGroup", component: Demo } satisfies Meta<
	typeof Demo
>;
export default meta;

export const Basic: StoryObj<typeof meta> = {};
