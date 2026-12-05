import { createEffect, createSignal, Show } from "solid-js";
import { Drawer } from "@codeui/solid/drawer";

export default function Demo() {
	const [mounted, setMounted] = createSignal(false);
	createEffect(() => true, ready => {
		setMounted(ready);
	});

	return (
		<Drawer open={mounted()} side="bottom" modal={false} preventScroll={false}>
			<div style={{ display: "grid", gap: "var(--cui-space-3)", width: "100%" }}>
				<Drawer.Trigger>Record details</Drawer.Trigger>
				<Show when={mounted()}>
					<div
						style={{
							position: "relative",
							isolation: "isolate",
							padding: "var(--cui-space-4)",
							overflow: "hidden",
						}}
					>
						<Drawer.Overlay style={{ position: "absolute", "z-index": 0 }} />
						<Drawer.Content
							onOpenAutoFocus={event => event.preventDefault()}
							style={{
								position: "relative",
								inset: "auto",
								"z-index": 1,
								transform: "none",
								"max-inline-size": "100%",
							}}
						>
							<Drawer.Title>Record details</Drawer.Title>
							<Drawer.Description>
								Review the export before downloading it.
							</Drawer.Description>
							<Drawer.CloseButton>Close</Drawer.CloseButton>
						</Drawer.Content>
					</div>
				</Show>
			</div>
		</Drawer>
	);
}
