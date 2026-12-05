import { AlertDialog } from "@codeui/solid/alert-dialog";
import { Button } from "@codeui/solid";

export default function Demo() {
	let cancel: HTMLButtonElement | undefined;
	return (
		<AlertDialog>
			<AlertDialog.Trigger>Remove access</AlertDialog.Trigger>
			<AlertDialog.Portal>
				<AlertDialog.Overlay />
				<AlertDialog.Content
					onOpenAutoFocus={event => {
						event.preventDefault();
						cancel?.focus();
					}}
				>
					<AlertDialog.Title>Remove collaborator access?</AlertDialog.Title>
					<AlertDialog.Description>
						This collaborator will lose access to the project.
					</AlertDialog.Description>
					<div
						style={{
							display: "flex",
							"justify-content": "flex-end",
							gap: "var(--cui-space-2)",
						}}
					>
						<AlertDialog.CloseButton ref={cancel}>Cancel</AlertDialog.CloseButton>
						<AlertDialog.CloseButton as={Button} theme="negative">
							Remove access
						</AlertDialog.CloseButton>
					</div>
				</AlertDialog.Content>
			</AlertDialog.Portal>
		</AlertDialog>
	);
}
