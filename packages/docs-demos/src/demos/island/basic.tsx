import { Island, IslandContent, Stack, Text } from "@codeui/solid";

export default function IslandBasic() {
	return (
		<Island as="aside" aria-label="Workspace">
			<IslandContent>
				<Stack gap="3">
					<Text weight="semibold">Workspace · Main</Text>
					<Island>
						<IslandContent padding="3">
							<Stack gap="3">
								<Text>Project files · Default</Text>
								<Island>
									<IslandContent padding="3">Pending changes · Raised</IslandContent>
								</Island>
							</Stack>
						</IslandContent>
					</Island>
					<Island variant="inset">
						<IslandContent padding="3">Build output · Inset</IslandContent>
					</Island>
				</Stack>
			</IslandContent>
		</Island>
	);
}
