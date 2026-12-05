import { AlertDialog } from "@codeui/solid/alert-dialog";

export default function Demo() {
	return (
		<AlertDialog open modal={false} preventScroll={false}>
			<div style={{ display: "grid", gap: "var(--cui-space-3)", width: "100%" }}>
				<AlertDialog.Trigger>Disconnect</AlertDialog.Trigger>
				<div
					style={{
						position: "relative",
						isolation: "isolate",
						padding: "var(--cui-space-4)",
						overflow: "hidden",
					}}
				>
					<AlertDialog.Overlay style={{ position: "absolute", "z-index": 0 }} />
					<AlertDialog.Content
						onOpenAutoFocus={event => event.preventDefault()}
						style={{
							position: "relative",
							inset: "auto",
							"z-index": 1,
							transform: "none",
							"max-inline-size": "100%",
						}}
					>
						<AlertDialog.Title>Disconnect device?</AlertDialog.Title>
						<AlertDialog.Description>
							Active sessions on the device will end.
						</AlertDialog.Description>
						<AlertDialog.CloseButton>Cancel</AlertDialog.CloseButton>
					</AlertDialog.Content>
				</div>
			</div>
		</AlertDialog>
	);
}
