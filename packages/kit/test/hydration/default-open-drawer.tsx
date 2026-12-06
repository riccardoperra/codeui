import { Drawer } from "../../src/ready/drawer";

export function DefaultOpenDrawer() {
	return (
		<Drawer defaultOpen>
			<Drawer.Trigger>Details</Drawer.Trigger>
			<Drawer.Portal>
				<Drawer.Overlay />
				<Drawer.Content>
					<Drawer.Title>Record details</Drawer.Title>
					<Drawer.CloseButton>Close details</Drawer.CloseButton>
				</Drawer.Content>
			</Drawer.Portal>
		</Drawer>
	);
}
