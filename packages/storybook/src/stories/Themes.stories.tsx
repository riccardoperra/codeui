import type { Meta, StoryObj } from "storybook-solidjs-vite";
import {
	Accordion,
	Badge,
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuPortal,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	Kbd,
	NumberField,
	SegmentedControl,
	SegmentedControlItem,
	SettingsGroup,
	SettingsRow,
	Switch,
	TextField,
} from "@codeui/solid";
import { createEffect, createSignal, For, onCleanup } from "solid-js";
import { type JSX } from "@solidjs/web";

const meta = {
	title: "DesignSystem/Themes",
	parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const palettes = [
	{ value: "inkstone", label: "Inkstone" },
	{ value: "obsidian", label: "Obsidian" },
] as const;
type Palette = (typeof palettes)[number]["value"];

/** Reads a resolved colour from the live theme and returns its contrast against another. */
function contrast(fg: string, bg: string) {
	const luminance = (color: string) => {
		const [r, g, b] = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(c => {
			const s = c / 255;
			return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
	return (a + 0.05) / (b + 0.05);
}

function resolve(token: string) {
	const probe = document.createElement("span");
	probe.style.color = `var(${token})`;
	document.body.append(probe);
	const value = getComputedStyle(probe).color;
	probe.remove();
	return value;
}

function Island(props: { children: JSX.Element; style?: JSX.CSSProperties; label?: string }) {
	return (
		<section
			aria-label={props.label}
			style={{
				background: "var(--cui-surface-canvas)",
				"box-shadow": "inset 0 0 0 var(--cui-border-width) var(--cui-border-island)",
				"border-radius": "var(--cui-radius-command)",
				padding: "var(--cui-space-3)",
				"box-sizing": "border-box",
				"min-height": 0,
				...props.style,
			}}
		>
			{props.children}
		</section>
	);
}

/** The user's content: the only colourful thing on screen. */
function CodeCard() {
	const lines: [string, string][][] = [
		[["#c792ea", "import"], ["#ededed", " { createSignal } "], ["#c792ea", "from"], ["#c3e88d", ' "solid-js"']],
		[],
		[["#c792ea", "export function"], ["#82aaff", " Counter"], ["#ededed", "() {"]],
		[["#c792ea", "  const"], ["#ededed", " [count, setCount] = "], ["#82aaff", "createSignal"], ["#ededed", "("], ["#f78c6c", "0"], ["#ededed", ");"]],
		[["#c792ea", "  return"], ["#ededed", " <"], ["#f07178", "button"], ["#ffcb6b", " onClick"], ["#ededed", "={() => setCount(c => c + "], ["#f78c6c", "1"], ["#ededed", ")}>"]],
		[["#ededed", "    {count()}"]],
		[["#ededed", "  </"], ["#f07178", "button"], ["#ededed", ">;"]],
		[["#ededed", "}"]],
	];
	return (
		<div
			style={{
				background: "linear-gradient(135deg, #ff7a59 0%, #c850c0 50%, #4158d0 100%)",
				padding: "56px",
				"border-radius": "12px",
			}}
		>
			<div
				style={{
					background: "#0d1117e6",
					"border-radius": "10px",
					padding: "18px 22px",
					"font-family": "var(--cui-font-family-mono)",
					"font-size": "14px",
					"line-height": 1.7,
					"min-width": "460px",
					"box-shadow": "0 20px 60px #0007",
				}}
			>
				<div style={{ display: "flex", gap: "7px", "margin-bottom": "14px" }}>
					<For each={["#ff5f57", "#febc2e", "#28c840"]}>
						{c => <span style={{ width: "12px", height: "12px", "border-radius": "50%", background: c }} />}
					</For>
				</div>
				<For each={lines}>
					{line => (
						<div style={{ "white-space": "pre", "min-height": "1.7em" }}>
							<For each={line}>{([color, text]) => <span style={{ color }}>{text}</span>}</For>
						</div>
					)}
				</For>
			</div>
		</div>
	);
}

const roles = [
	{ name: "Page", token: "--cui-surface-panel" },
	{ name: "Island", token: "--cui-surface-canvas" },
	{ name: "Field", token: "--cui-surface-input" },
	{ name: "Hover", token: "--cui-surface-field-hover" },
	{ name: "Floating", token: "--cui-surface-dialog" },
];
const texts = [
	{ name: "Primary", token: "--cui-text-default" },
	{ name: "Secondary", token: "--cui-text-muted" },
	{ name: "Tertiary", token: "--cui-text-tertiary" },
	{ name: "Disabled", token: "--cui-text-disabled" },
];

/** Live swatches with the contrast of each text tone on each surface, read from the active theme. */
function Swatches(props: { version: string }) {
	const [rows, setRows] = createSignal<{ name: string; bg: string; cells: { name: string; fg: string; ratio: number }[] }[]>([]);
	createEffect(
		() => props.version,
		() => {
			requestAnimationFrame(() =>
				setRows(
					roles.map(role => {
						const bg = resolve(role.token);
						return {
							name: role.name,
							bg,
							cells: texts.map(t => {
								const fg = resolve(t.token);
								return { name: t.name, fg, ratio: contrast(fg, bg) };
							}),
						};
					}),
				),
			);
		},
	);
	return (
		<div style={{ display: "grid", "grid-template-columns": "repeat(5, 1fr)", gap: "var(--cui-space-1-5)" }}>
			<For each={rows()}>
				{row => (
					<div
						style={{
							background: row.bg,
							"border-radius": "var(--cui-radius-card)",
							padding: "var(--cui-space-3)",
							"box-shadow": "inset 0 0 0 1px #ffffff14",
							display: "flex",
							"flex-direction": "column",
							gap: "2px",
						}}
					>
						<span style={{ "font-size": "12px", "font-weight": 600, color: "var(--cui-text-default)" }}>
							{row.name}
						</span>
						<For each={row.cells}>
							{cell => (
								<span
									style={{
										color: cell.fg,
										"font-size": "12px",
										"font-variant-numeric": "tabular-nums",
										display: "flex",
										"justify-content": "space-between",
									}}
								>
									<span>{cell.name}</span>
									<span style={{ opacity: cell.ratio < 4.5 && cell.name !== "Disabled" ? 1 : 0.9 }}>
										{cell.ratio.toFixed(1)}
										{cell.ratio < 4.5 && cell.name !== "Disabled" ? " ⚠" : ""}
									</span>
								</span>
							)}
						</For>
					</div>
				)}
			</For>
		</div>
	);
}

/** Switches the palette the way an app does: `data-cui-palette` on the root, with both palettes loaded. */
function Lab(props: { initial: Palette }) {
	const [palette, setPalette] = createSignal<Palette>(props.initial);
	const root = document.documentElement;
	const previous = root.getAttribute("data-cui-palette");

	createEffect(palette, p => {
		if (p === "obsidian") root.setAttribute("data-cui-palette", "obsidian");
		else root.removeAttribute("data-cui-palette");
	});
	onCleanup(() => {
		if (previous) root.setAttribute("data-cui-palette", previous);
		else root.removeAttribute("data-cui-palette");
	});

	return (
		<div
			style={{
				background: "var(--cui-surface-panel)",
				color: "var(--cui-text-default)",
				"font-family": "var(--cui-font-family-sans)",
				"min-height": "100vh",
				padding: "var(--cui-space-1-5)",
				"box-sizing": "border-box",
				display: "grid",
				"grid-template-rows": "auto 1fr auto",
				gap: "var(--cui-space-1-5)",
			}}
		>
			<header
				style={{
					display: "flex",
					"align-items": "center",
					gap: "var(--cui-space-2)",
					"min-height": "36px",
					padding: "0 var(--cui-space-2)",
				}}
			>
				<span style={{ "font-weight": 600, "font-size": "14px" }}>CodeImage</span>
				<span style={{ color: "var(--cui-text-tertiary)", "font-size": "13px" }}>/ counter.tsx</span>
				<div style={{ flex: 1 }} />
				<SegmentedControl
					aria-label="Palette"
					value={palette()}
					onChange={v => setPalette(v as Palette)}
					size="xs"
				>
					<For each={palettes}>
						{p => <SegmentedControlItem value={p.value}>{p.label}</SegmentedControlItem>}
					</For>
				</SegmentedControl>
				<span style={{ display: "inline-flex", gap: "2px" }}>
					<Kbd>⌘</Kbd>
					<Kbd>K</Kbd>
				</span>
				<DropdownMenu>
					<DropdownMenuTrigger as={Button} variant="secondary" size="sm">
						Share
					</DropdownMenuTrigger>
					<DropdownMenuPortal>
						<DropdownMenuContent>
							<DropdownMenuItem rightSlot="⌘C">Copy link</DropdownMenuItem>
							<DropdownMenuItem rightSlot="⇧⌘C">Copy as image</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem>Embed…</DropdownMenuItem>
							<DropdownMenuItem disabled>Publish to gallery</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenuPortal>
				</DropdownMenu>
				<Button variant="primary" size="sm">
					Export
				</Button>
			</header>

			<div
				style={{
					display: "grid",
					"grid-template-columns": "1fr 360px",
					gap: "var(--cui-space-1-5)",
					"min-height": "560px",
				}}
			>
				<Island label="Canvas" style={{ display: "grid", "place-items": "center", position: "relative" }}>
					<CodeCard />
					<div
						style={{
							position: "absolute",
							bottom: "16px",
							left: "50%",
							transform: "translateX(-50%)",
							display: "flex",
							gap: "var(--cui-space-1)",
							padding: "var(--cui-space-1-5)",
							background: "var(--cui-surface-dialog)",
							"border-radius": "var(--cui-radius-command)",
							"box-shadow": "var(--cui-shadow-dialog)",
						}}
					>
						<Button variant="secondary" size="sm">
							Format
						</Button>
						<Button variant="secondary" size="sm">
							Animate
						</Button>
						<Button variant="secondary" size="sm">
							Preview
						</Button>
					</div>
				</Island>

				<Island label="Settings" style={{ overflow: "auto", display: "flex", "flex-direction": "column", gap: "var(--cui-space-3)" }}>
					<Accordion
						aria-label="Editor settings"
						defaultValue="frame"
						items={[
							{
								value: "frame",
								icon: "□",
								title: "Frame",
								summary: "64px",
								content: (
									<div style={{ display: "flex", "flex-direction": "column", gap: "var(--cui-space-3)" }}>
										<TextField label="Title" placeholder="Untitled" size="sm" />
										<NumberField label="Padding" defaultValue={64} size="sm" />
										<Switch label="Drop shadow" defaultChecked />
										<Switch label="Transparent background" />
										<SegmentedControl aria-label="Radius" defaultValue="md" size="sm" fluid>
											<SegmentedControlItem value="none">None</SegmentedControlItem>
											<SegmentedControlItem value="md">Medium</SegmentedControlItem>
											<SegmentedControlItem value="lg">Large</SegmentedControlItem>
										</SegmentedControl>
									</div>
								),
							},
							{ value: "window", icon: "◈", title: "Window", summary: "macOS", content: <p>Window chrome.</p> },
							{ value: "language", icon: "⌘", title: "Language", summary: "TypeScript", content: <p>Syntax.</p> },
						]}
					/>
					<SettingsGroup title="Export">
						<SettingsRow
							label="Retina"
							marker={<Badge>New</Badge>}
							description="Export at twice the size."
							compactControl
						>
							{control => <Switch {...control} defaultChecked />}
						</SettingsRow>
						<SettingsRow label="Watermark" description="Not available on the free plan." compactControl>
							{control => <Switch {...control} disabled />}
						</SettingsRow>
					</SettingsGroup>
				</Island>
			</div>

			<Island label="Palette" style={{ padding: "var(--cui-space-3)" }}>
				<Swatches version={palette()} />
			</Island>
		</div>
	);
}

export const Inkstone: Story = { render: () => <Lab initial="inkstone" /> };
export const Obsidian: Story = { render: () => <Lab initial="obsidian" /> };
