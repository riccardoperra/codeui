import { createSignal } from "solid-js";
import { Button, Dialog, DialogPanelFooter } from "@codeui/solid";
import { InfoIcon } from "../build-settings/icons";

export default function DialogBasic() {
	const [open, setOpen] = createSignal(false);
	return (
		<>
			<Button variant="negative" onClick={() => setOpen(true)}>
				Delete snippet
			</Button>
			<Dialog
				open={open()}
				onOpenChange={setOpen}
				title="Delete snippet?"
				icon={<InfoIcon />}
				description="The snippet and its export history are removed. This cannot be undone."
				size="sm"
			>
				<DialogPanelFooter>
					<Button variant="secondary" onClick={() => setOpen(false)}>
						Cancel
					</Button>
					<Button variant="negative" onClick={() => setOpen(false)}>
						Delete snippet
					</Button>
				</DialogPanelFooter>
			</Dialog>
		</>
	);
}
