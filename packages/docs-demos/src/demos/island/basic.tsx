import { Island, IslandContent, Stack, Text } from "@codeui/solid";

export default function IslandBasic() {
	return (
		<Island as="aside" aria-label="Workspace">
			<IslandContent>
				<Stack gap="3">
					<Text weight="semibold">Workspace · Default</Text>
					<Island variant="inset">
						<IslandContent padding="3">
							<Text tone="muted">Project files · Inset</Text>
						</IslandContent>
					</Island>
					<Island variant="raised">
						<IslandContent padding="3">
							<Text tone="muted">Pending changes · Raised</Text>
						</IslandContent>
					</Island>
				</Stack>
			</IslandContent>
		</Island>
	);
}
