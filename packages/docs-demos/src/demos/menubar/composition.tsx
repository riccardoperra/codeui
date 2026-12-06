import { Menubar } from "@codeui/solid/menubar";

export default function Demo() {
	return (
		<Menubar aria-label="Editor actions">
			<Menubar.Menu>
				<Menubar.Trigger>File</Menubar.Trigger>
				<Menubar.Portal>
					<Menubar.Content>
						<Menubar.Item>New file</Menubar.Item>
						<Menubar.Item>Save</Menubar.Item>
						<Menubar.Separator />
						<Menubar.Item disabled>Export</Menubar.Item>
					</Menubar.Content>
				</Menubar.Portal>
			</Menubar.Menu>
			<Menubar.Menu>
				<Menubar.Trigger>Edit</Menubar.Trigger>
				<Menubar.Portal>
					<Menubar.Content>
						<Menubar.Item>Rename</Menubar.Item>
					</Menubar.Content>
				</Menubar.Portal>
			</Menubar.Menu>
		</Menubar>
	);
}
