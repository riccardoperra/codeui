import type { Meta, StoryObj } from "storybook-solidjs-vite";
import Demo from "../../../docs-demos/src/demos/meter/basic";

const meta = { title: "DesignSystem/Meter", component: Demo } satisfies Meta<typeof Demo>;
export default meta;

export const Basic: StoryObj<typeof meta> = {};
