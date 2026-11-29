import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { RadioList, RadioListItem, RadioListProps } from "@codeui/solid";
import { For } from "solid-js";
import { DocsMultipleItemsContainer } from "./components/Section.jsx";

const radioSizes = ["xs", "sm", "md", "lg", "xl"] as const;

// More on how to set up stories at: https://storybook.js.org/docs/7.0/solid/writing-stories/introduction
const meta = {
	title: "DesignSystem/RadioList",
	component: (props: RadioListProps) => (
		<RadioList {...props} defaultValue={"Apple"}>
			<RadioListItem label={"Apple"} value={"Apple"} />
			<RadioListItem label={"Fruit"} value={"Fruit"} />
			<RadioListItem label={"Garden"} value={"Garden"} />
		</RadioList>
	),
	tags: ["autodocs"],
	argTypes: {
		label: {
			defaultValue: "My label",
			type: "string",
			control: { type: "text" },
		},
		orientation: {
			defaultValue: "horizontal",
			type: "string",
			options: ["horizontal", "vertical"],
			control: { type: "inline-radio" },
		},
		description: {
			defaultValue: "",
			control: { type: "text" },
		},
		validationState: {
			options: ["valid", "invalid"],
			control: { type: "inline-radio" },
		},
		errorMessage: {
			if: { arg: "validationState", eq: "invalid" },
			defaultValue: "Value is not valid.",
			control: { type: "text" },
		},
	},
} satisfies Meta<typeof RadioList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const RadioListHorizontal: Story = {
	args: {
		orientation: "horizontal",
	},
};

export const RadioListVertical: Story = {
	args: {
		orientation: "vertical",
	},
};

export const Sizes: Story = {
	render: (props: RadioListProps) => (
		<DocsMultipleItemsContainer>
			<For each={radioSizes}>
				{size => (
					<meta.component
						{...props}
						description={"This is just a description."}
						label={`Radio List (${size})`}
						size={size}
					/>
				)}
			</For>
		</DocsMultipleItemsContainer>
	),
};

export const Validation: Story = {
	render: (props: RadioListProps) => (
		<DocsMultipleItemsContainer>
			<For each={radioSizes}>
				{size => (
					<meta.component
						{...props}
						label={`Radio List (${size})`}
						validationState={"invalid"}
						errorMessage={"Invalid value"}
						size={size}
					/>
				)}
			</For>
		</DocsMultipleItemsContainer>
	),
};

export const FieldApi: Story = {
	render: () => (
		<RadioList
			aria-label="Layout"
			class="layout-options"
			classes={{ items: "layout-items" }}
		>
			<RadioListItem
				value="compact"
				label={<strong>Compact</strong>}
				class="compact-option"
			/>
			<RadioListItem value="wide" label="Wide" disabled />
		</RadioList>
	),
};
