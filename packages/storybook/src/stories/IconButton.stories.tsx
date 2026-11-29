import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { IconButton } from "@codeui/solid";
import { For } from "solid-js";
import { ShareIcon } from "./components/ShareIcon.jsx";
import { DocsItemsContainer, DocsMultipleItemsContainer } from "./components/Section.jsx";

const buttonThemes = ["primary", "secondary", "tertiary", "negative", "caution"] as const;

const buttonSizes = ["xs", "sm", "md", "lg"] as const;

// More on how to set up stories at: https://storybook.js.org/docs/7.0/solid/writing-stories/introduction
const meta = {
	title: "DesignSystem/IconButton",
	component: props => (
		<IconButton {...props}>
			<ShareIcon />
		</IconButton>
	),
	args: {
		"aria-label": "Icon",
	},
	argTypes: {
		variant: {
			options: buttonThemes,
			control: { type: "inline-radio" },
		},
		size: {
			options: buttonSizes,
			control: { type: "inline-radio" },
		},
		loading: {
			control: "boolean",
		},
	},

	tags: ["autodocs"],
	// argTypes: {
	// 	backgroundColor: { control: "color" },
	// },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

// More on writing stories with args: https://storybook.js.org/docs/7.0/solid/writing-stories/args
export const Primary: Story = {
	args: {
		"aria-label": "Primary Icon",
		variant: "primary",
		children: <ShareIcon />,
	},
};

export const Secondary: Story = {
	args: {
		"aria-label": "Secondary Icon",
		variant: "secondary",
		children: <ShareIcon />,
	},
};

export const Tertiary: Story = {
	args: {
		"aria-label": "Tertiary Icon",
		variant: "tertiary",
		children: <ShareIcon />,
	},
};

export const Caution: Story = {
	args: {
		"aria-label": "Caution Icon",
		variant: "caution",
		children: <ShareIcon />,
	},
};

export const Negative: Story = {
	args: {
		"aria-label": "Negative Icon",
		variant: "negative",
		children: <ShareIcon />,
	},
};

export const Disabled: Story = {
	args: {
		"aria-label": "Negative Icon",
		variant: "secondary",
		disabled: true,
		children: <ShareIcon />,
	},
};

export const Sizes: Story = {
	render: () => (
		<div class="itemsContainer">
			<For each={buttonSizes}>
				{size => (
					<IconButton aria-label={`Icon (${size})`} size={size} variant={"primary"}>
						<ShareIcon />
					</IconButton>
				)}
			</For>
		</div>
	),
};

export const Pill: Story = {
	render: () => (
		<div class="itemsContainer">
			<For each={buttonSizes}>
				{size => (
					<IconButton aria-label={"Icon"} size={size} variant={"secondary"} pill>
						<ShareIcon />
					</IconButton>
				)}
			</For>
		</div>
	),
};

export const Loading: Story = {
	render: () => (
		<DocsMultipleItemsContainer>
			<For each={buttonThemes}>
				{theme => (
					<DocsItemsContainer>
						<For each={buttonSizes}>
							{size => (
								<IconButton aria-label={"Icon"} size={size} variant={theme} loading>
									<ShareIcon />
								</IconButton>
							)}
						</For>
					</DocsItemsContainer>
				)}
			</For>
		</DocsMultipleItemsContainer>
	),
};
