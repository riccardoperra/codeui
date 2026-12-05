import { ContextMenu } from "@codeui/solid/context-menu";

export default function Demo() {
	return (
		<ContextMenu>
			<ContextMenu.Trigger>Open actions for this preview</ContextMenu.Trigger>
			<ContextMenu.Portal>
				<ContextMenu.Content>
					<ContextMenu.Item>Copy name</ContextMenu.Item>
					<ContextMenu.Item>Duplicate</ContextMenu.Item>
				</ContextMenu.Content>
			</ContextMenu.Portal>
		</ContextMenu>
	);
}
