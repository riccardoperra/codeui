import { createSignal } from "solid-js";
import { Stack, Button } from "@codeui/solid";
import * as D from "@codeui/solid/dialog/parts";

export default function DialogParts() {
	const [open, setOpen] = createSignal(false);
	return (
		<D.Root open={open()} onOpenChange={setOpen}>
			<D.Trigger as={Button} variant="secondary">
				Export as video
			</D.Trigger>
			<D.Portal>
				<D.Overlay />
				<D.Positioner size="sm">
					<D.Content size="sm">
						<D.Header>
							<D.Title>Export as video</D.Title>
							<D.CloseButton />
						</D.Header>
						<D.Description>Pick a format and a frame rate.</D.Description>
						<D.Body>The export runs in the background. You can keep editing.</D.Body>
						<D.Footer>
							<Stack direction="row" gap="0" justify="end">
								<Button variant="primary" onClick={() => setOpen(false)}>
									Start export
								</Button>
							</Stack>
						</D.Footer>
					</D.Content>
				</D.Positioner>
			</D.Portal>
		</D.Root>
	);
}
