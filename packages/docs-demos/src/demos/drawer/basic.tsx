import { Drawer } from "@codeui/solid/drawer";

export default function Demo() {
	return (
		<Drawer side="bottom">
			<Drawer.Trigger>Record details</Drawer.Trigger>
			<Drawer.Portal>
				<Drawer.Overlay />
				<Drawer.Content>
					<Drawer.Title>Record details</Drawer.Title>
					<Drawer.Description>
						Review the export before downloading it.
					</Drawer.Description>
					<div>
						<Drawer.CloseButton>Close</Drawer.CloseButton>
					</div>
				</Drawer.Content>
			</Drawer.Portal>
		</Drawer>
	);
}
