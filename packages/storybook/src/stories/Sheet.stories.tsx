import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { Button, Sheet, TextArea, TextField } from "@codeui/solid";
import * as S from "@codeui/solid/sheet/parts";
import { createSignal, For, Show } from "solid-js";
import { DocsItemsContainer } from "./components/Section.jsx";

const meta = {
	title: "DesignSystem/Sheet",
	component: Sheet,
	tags: ["autodocs"],
	argTypes: {},
} satisfies Meta<typeof Sheet>;

export default meta;

type Story = StoryObj<typeof meta>;

const layers = ["Background", "Window", "Code", "Watermark"];

function LayerList() {
	return (
		<ul
			style={{ margin: 0, padding: 0, "list-style": "none", display: "grid", gap: "8px" }}
		>
			<For each={layers}>{layer => <li>{layer}</li>}</For>
		</ul>
	);
}

export const Sides: Story = {
	render: () => (
		<DocsItemsContainer>
			<For each={["bottom", "left", "right"] as const}>
				{side => {
					const [open, setOpen] = createSignal(false);
					return (
						<>
							<Button variant={"secondary"} onClick={() => setOpen(true)}>
								Open ({side})
							</Button>
							<Sheet
								open={open()}
								onOpenChange={setOpen}
								side={side}
								title={`Layers (${side})`}
								description="Reorder what the frame shows."
								footer={
									<Button variant={"primary"} size={"sm"} onClick={() => setOpen(false)}>
										Done
									</Button>
								}
							>
								<LayerList />
							</Sheet>
						</>
					);
				}}
			</For>
		</DocsItemsContainer>
	),
};

/** Opened on load. Hidden from the docs page, where an open modal would cover it. */
export const Bottom: Story = {
	tags: ["!autodocs"],
	render: () => (
		<Sheet
			defaultOpen
			title={
				<>
					Export <strong>image</strong>
				</>
			}
			description="The image keeps the frame's size."
			footer={
				<>
					<Button variant={"secondary"} size={"sm"}>
						Copy
					</Button>
					<Button variant={"primary"} size={"sm"}>
						Export
					</Button>
				</>
			}
		>
			<TextField label="File name" value="codeimage-snippet" />
		</Sheet>
	),
};

/** Opened on load. Hidden from the docs page, where an open modal would cover it. */
export const Right: Story = {
	tags: ["!autodocs"],
	render: () => (
		<Sheet defaultOpen side={"right"} title="Layers" closeLabel="Close layers">
			<LayerList />
		</Sheet>
	),
};

/** Opened on load. Drag the handle down to dismiss, or tap it to close. */
export const Draggable: Story = {
	tags: ["!autodocs"],
	render: () => (
		<Sheet defaultOpen draggable title="Layers" closeLabel="Close layers">
			<LayerList />
		</Sheet>
	),
};

/**
 * A nonmodal sheet built from parts and mounted in the layout, like the
 * CodeImage phone dock. There is no scrim, so the frame above stays usable.
 * Its handle drags the sheet down to dismiss it.
 */
export const DockedParts: Story = {
	tags: ["!autodocs"],
	render: () => {
		const [slot, setSlot] = createSignal<HTMLElement>();
		return (
			<div
				style={{
					display: "flex",
					"flex-direction": "column",
					height: "480px",
					width: "390px",
				}}
			>
				<div style={{ flex: 1, display: "grid", "place-items": "center" }}>
					<Button variant={"secondary"}>Frame</Button>
				</div>
				<div ref={setSlot} style={{ position: "relative", height: "40%" }} />
				<Show when={slot()}>
					{mount => (
						<S.Root defaultOpen modal={false}>
							<S.Portal mount={mount()}>
								<S.Content
									aria-label="Layers"
									style={{ "max-height": "100%" }}
								>
									<S.Handle aria-label="Close layers" />
									<S.Body>
										<LayerList />
									</S.Body>
								</S.Content>
							</S.Portal>
						</S.Root>
					)}
				</Show>
			</div>
		);
	},
};

type Automation = { id: string; name: string; schedule: string; prompt: string };

const automations: Automation[] = [
	{ id: "digest", name: "Morning digest", schedule: "Weekdays at 09:00", prompt: "Summarise yesterday's merged pull requests." },
	{ id: "triage", name: "Issue triage", schedule: "Every hour", prompt: "Label new issues and ask for missing steps." },
	{ id: "deps", name: "Dependency check", schedule: "Mondays at 08:00", prompt: "List outdated packages with a breaking change." },
];

/**
 * A right sheet mounted in the content island, as on CodeLoom's Automations
 * page. It covers the island, not the sidebar. Choosing another row, or Edit,
 * swaps what the open sheet shows without closing it. At 768px and below it
 * becomes a bottom sheet with a grip.
 */
function AutomationsDrawer(props: { modal: boolean }) {
	const [island, setIsland] = createSignal<HTMLElement>();
	const [open, setOpen] = createSignal(false);
	const [view, setView] = createSignal<{ kind: "detail" | "form"; automation?: Automation }>({ kind: "form" });
	const show = (next: { kind: "detail" | "form"; automation?: Automation }) => {
		setView(next);
		setOpen(true);
	};
	return (
		<div class="story-automations">
			<style>{`
				.story-automations { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 6px; height: 560px; padding: 6px; box-sizing: border-box; background: var(--cui-surface-panel); }
				.story-automations nav { padding: 12px; color: var(--cui-text-muted); font-size: var(--cui-font-size-sm); }
				.story-automations main { position: relative; overflow: hidden; border-radius: 22px; background: var(--cui-surface-canvas); padding: 16px; display: flex; flex-direction: column; gap: 12px; }
				.story-automations main header { display: flex; align-items: center; justify-content: space-between; }
				.story-automations main h1 { margin: 0; font-size: var(--cui-font-size-md); color: var(--cui-text-default); }
				.story-automations ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 2px; }
				.story-automations li button { all: unset; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr) auto; width: 100%; padding: 10px 12px; border-radius: 10px; color: var(--cui-text-default); font-size: var(--cui-font-size-sm); cursor: pointer; }
				.story-automations li button[aria-current="true"] { background: var(--cui-surface-panel); }
				.story-automations li button:focus-visible { outline: var(--cui-focus-width) solid var(--cui-focus-color); outline-offset: calc(var(--cui-focus-width) * -1); }
				.story-automations li small { color: var(--cui-text-muted); }
				.story-automations dl { display: grid; grid-template-columns: 96px 1fr; gap: 8px 12px; margin: 0; font-size: var(--cui-font-size-sm); }
				.story-automations dt { color: var(--cui-text-muted); }
				.story-automations dd { margin: 0; }
				@media (max-width: 768px) { .story-automations { grid-template-columns: minmax(0, 1fr); height: 100dvh; } .story-automations nav { display: none; } }
			`}</style>
			<nav aria-label="Workspace">Chat · Automations · Settings</nav>
			<main ref={setIsland}>
				<header>
					<h1>Automations</h1>
					<Button variant={"primary"} size={"sm"} onClick={() => show({ kind: "form" })}>
						New automation
					</Button>
				</header>
				<ul>
					<For each={automations}>
						{automation => (
							<li>
								<button
									type="button"
									data-row
									aria-current={open() && view().automation?.id === automation.id ? "true" : undefined}
									onClick={() => show({ kind: "detail", automation })}
								>
									<span>{automation.name}</span>
									<small>{automation.schedule}</small>
								</button>
							</li>
						)}
					</For>
				</ul>
				<Show when={island()}>
					{mount => (
						<Sheet
							side={"right"}
							draggable
							modal={props.modal}
							mount={mount()}
							open={open()}
							onOpenChange={setOpen}
							closeLabel="Close automation"
							title={view().kind === "form" ? (view().automation ? "Edit automation" : "New automation") : view().automation?.name}
							contentProps={{
								// Choosing another row swaps the content instead of closing the sheet.
								onInteractOutside: event => {
									if ((event.target as Element | null)?.closest?.("[data-row]")) event.preventDefault();
								},
							}}
							footer={
								<>
									<Button variant={"secondary"} size={"sm"} onClick={() => setOpen(false)}>
										{view().kind === "form" ? "Cancel" : "Close"}
									</Button>
									<Show
										when={view().kind === "detail"}
										fallback={
											<Button variant={"primary"} size={"sm"} onClick={() => setOpen(false)}>
												Save
											</Button>
										}
									>
										<Button variant={"primary"} size={"sm"} onClick={() => setView({ kind: "form", automation: view().automation })}>
											Edit
										</Button>
									</Show>
								</>
							}
						>
							<Show
								when={view().kind === "form"}
								fallback={
									<dl>
										<dt>Schedule</dt>
										<dd>{view().automation?.schedule}</dd>
										<dt>Prompt</dt>
										<dd>{view().automation?.prompt}</dd>
									</dl>
								}
							>
								<div style={{ display: "grid", gap: "16px" }}>
									<TextField label="Name" value={view().automation?.name ?? ""} />
									<TextField label="Schedule" value={view().automation?.schedule ?? "Weekdays at 09:00"} />
									<TextArea label="Prompt" value={view().automation?.prompt ?? ""} />
								</div>
							</Show>
						</Sheet>
					)}
				</Show>
			</main>
		</div>
	);
}

/** Modal: a scrim covers the island, and a click on it closes the sheet. */
export const Drawer: Story = {
	tags: ["!autodocs"],
	parameters: { layout: "fullscreen" },
	render: () => <AutomationsDrawer modal />,
};

/** Nonmodal: the rows stay usable, and choosing one swaps the open sheet. */
export const DrawerNonmodal: Story = {
	tags: ["!autodocs"],
	parameters: { layout: "fullscreen" },
	render: () => <AutomationsDrawer modal={false} />,
};
