import { NavigationMenu } from "@codeui/solid/navigation-menu";

export default function Demo() {
	return (
		<NavigationMenu>
			<NavigationMenu.Menu>
				<NavigationMenu.Trigger>Resources</NavigationMenu.Trigger>
				<NavigationMenu.Portal>
					<NavigationMenu.Content>
						<NavigationMenu.Item href="/docs">Documentation</NavigationMenu.Item>
						<NavigationMenu.Item href="/docs/design/color">
							Color guidelines
						</NavigationMenu.Item>
					</NavigationMenu.Content>
				</NavigationMenu.Portal>
			</NavigationMenu.Menu>
			<NavigationMenu.Viewport />
		</NavigationMenu>
	);
}
