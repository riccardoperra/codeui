import type { Meta, StoryObj } from "storybook-solidjs-vite";
import {
	Button,
	createToaster,
	Toaster,
	type ToastController,
	type ToastOptions,
} from "@codeui/solid";
import type { ToastPosition } from "@codeui/solid/toast/parts";
import { onSettled } from "solid-js";
import { type JSX } from "@solidjs/web";

/**
 * Each story owns a controller and a Toaster. The transformed frame contains
 * the fixed region, so the toasts stay inside the story on the docs page.
 */
function Frame(props: {
	label: string;
	height: string;
	position?: ToastPosition;
	expand?: boolean;
	theme?: ToastOptions["theme"];
	toasts?: ToastOptions[];
	children?: (toaster: ToastController) => JSX.Element;
}) {
	const toaster = createToaster({ duration: Infinity });
	onSettled(() => props.toasts?.forEach(toast => toaster.show(toast)));
	return (
		<div
			style={{ position: "relative", height: props.height, transform: "translateZ(0)" }}
		>
			{props.children?.(toaster)}
			<Toaster
				toaster={toaster}
				position={props.position}
				limit={5}
				expand={props.expand}
				theme={props.theme}
				closeLabel="Dismiss"
				aria-label={`${props.label} notifications`}
			/>
		</div>
	);
}

const meta = {
	title: "DesignSystem/Toaster",
	tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Tones: Story = {
	render: () => (
		<Frame
			label="Tones"
			height="420px"
			expand
			toasts={(["neutral", "info", "success", "warning", "danger"] as const).map(
				tone => ({
					tone,
					title: `${tone[0].toUpperCase()}${tone.slice(1)}`,
					description: "Snippet exported to your downloads.",
				}),
			)}
		/>
	),
};

/** The default: newest in front, older ones peek behind. Hover or focus to fan out. */
export const Stacked: Story = {
	render: () => (
		<Frame
			label="Stacked"
			height="420px"
			position="bottom-right"
			toasts={[
				{
					tone: "info",
					title: "Mary mentioned you in #welcome",
					description: "Hello! For my actual job I have no bot-specific skills.",
					action: { label: "Open Inbox", onClick: ({ dismiss }) => dismiss() },
				},
				{
					tone: "info",
					title: "100xDeveloper in #welcome",
					description:
						"Hi! My own skills are code-review, which reviews a branch, a PR or work in progress since a fixed point, on two axes.",
					action: { label: "Open Inbox", onClick: ({ dismiss }) => dismiss() },
				},
				{
					tone: "success",
					title: "Snippet exported",
					description: "Saved to your downloads.",
				},
			]}
		>
			{toaster => {
				let count = 0;
				return (
					<div style={{ padding: "16px" }}>
						<Button
							variant="secondary"
							onClick={() =>
								toaster.show({
									tone: "info",
									title: `Notification ${++count}`,
									description: "Someone replied in #welcome.",
									duration: 6000,
								})
							}
						>
							Add notification
						</Button>
					</div>
				);
			}}
		</Frame>
	),
};

/** `theme="inverted"` on the Toaster: light toasts on a dark page, dark toasts on a light one. */
export const Inverted: Story = {
	render: () => (
		<Frame
			label="Inverted"
			height="240px"
			theme="inverted"
			toasts={[
				{ description: "Forced dark, whatever the page.", theme: "dark" },
				{ tone: "success", title: "Snippet exported", description: "Saved to your downloads." },
			]}
		/>
	),
};

export const WithAction: Story = {
	render: () => (
		<Frame
			label="Action"
			height="204px"
			toasts={[
				{
					description: "Code pasted. Format it?",
					action: { label: "Format", onClick: toast => toast.dismiss() },
				},
				{
					tone: "danger",
					description: "Export failed.",
					action: { label: "Retry", onClick: () => {} },
					closeable: false,
				},
			]}
		/>
	),
};

export const RichContent: Story = {
	render: () => (
		<Frame
			label="Rich content"
			height="184px"
			toasts={[
				{
					tone: "success",
					theme: "light",
					description: toast => (
						<span>
							Image copied. <strong>Toast #{toast.id}</strong> uses the light theme.
						</span>
					),
				},
			]}
		/>
	),
};

export const Loading: Story = {
	render: () => (
		<Frame label="Loading" height="184px">
			{toaster => {
				onSettled(() => {
					toaster.promise(new Promise(() => {}), {
						loading: { description: "Exporting snippet…" },
						success: { description: "Exported" },
						error: { description: "Failed" },
					});
				});
				return null;
			}}
		</Frame>
	),
};

export const Interactive: Story = {
	render: () => (
		<Frame label="Interactive" height="320px" position="top-right">
			{toaster => {
				let count = 0;
				const save = () =>
					toaster.promise(new Promise(resolve => setTimeout(resolve, 1200)), {
						loading: { description: "Saving…" },
						success: { description: "Saved", duration: 3000 },
						error: { description: "Could not save" },
					});
				return (
					<div style={{ display: "flex", gap: "8px", padding: "16px" }}>
						<Button
							variant="secondary"
							onClick={() =>
								toaster.show({ description: `Message ${++count}`, duration: 4000 })
							}
						>
							Show
						</Button>
						<Button variant="secondary" onClick={save}>
							Save
						</Button>
						<Button variant="secondary" onClick={() => toaster.clear()}>
							Clear
						</Button>
					</div>
				);
			}}
		</Frame>
	),
};
