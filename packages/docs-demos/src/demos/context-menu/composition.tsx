import { ContextMenu } from "@codeui/solid/context-menu";

export default function Demo() {
	return (
		<ContextMenu>
			<ContextMenu.Trigger>Open actions for this preview</ContextMenu.Trigger>
			<ContextMenu.Portal>
				<ContextMenu.Content>
					<ContextMenu.Group>
						<ContextMenu.GroupLabel>Preview</ContextMenu.GroupLabel>
						<ContextMenu.Item>Copy name</ContextMenu.Item>
					</ContextMenu.Group>
					<ContextMenu.Separator />
					<ContextMenu.Item disabled>Duplicate</ContextMenu.Item>
				</ContextMenu.Content>
			</ContextMenu.Portal>
		</ContextMenu>
	);
}
