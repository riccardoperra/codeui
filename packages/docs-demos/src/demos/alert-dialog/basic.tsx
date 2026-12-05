import { AlertDialog } from "@codeui/solid/alert-dialog";
import { Button } from "@codeui/solid";

export default function Demo() {
	return (
		<AlertDialog>
			<AlertDialog.Trigger>Disconnect</AlertDialog.Trigger>
			<AlertDialog.Portal>
				<AlertDialog.Overlay />
				<AlertDialog.Content>
					<AlertDialog.Title>Disconnect device?</AlertDialog.Title>
					<AlertDialog.Description>
						Active sessions on the device will end.
					</AlertDialog.Description>
					<div
						style={{
							display: "flex",
							"justify-content": "flex-end",
							gap: "var(--cui-space-2)",
						}}
					>
						<AlertDialog.CloseButton>Cancel</AlertDialog.CloseButton>
						<AlertDialog.CloseButton as={Button} theme="negative">
							Disconnect
						</AlertDialog.CloseButton>
					</div>
				</AlertDialog.Content>
			</AlertDialog.Portal>
		</AlertDialog>
	);
}
