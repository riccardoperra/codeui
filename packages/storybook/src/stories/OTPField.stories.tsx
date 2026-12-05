import type { Meta, StoryObj } from "storybook-solidjs-vite";
import Demo from "../../../docs-demos/src/demos/otp-field/basic";

const meta = { title: "DesignSystem/OTPField", component: Demo } satisfies Meta<
	typeof Demo
>;
export default meta;

export const Basic: StoryObj<typeof meta> = {};
