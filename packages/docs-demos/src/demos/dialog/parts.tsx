import { createSignal, createUniqueId } from "solid-js";
import { Button, Stack, Switch, Text, TextField } from "@codeui/solid";
import * as D from "@codeui/solid/dialog/parts";
import { PenIcon } from "../build-settings/icons";

export default function DialogParts() {
	const [open, setOpen] = createSignal(false);
	const [name, setName] = createSignal("Release banner");
	const [description, setDescription] = createSignal(
		"Code sample for the release announcement.",
	);
	const [shared, setShared] = createSignal(false);
	const formId = createUniqueId();

	return (
		<D.Root open={open()} onOpenChange={setOpen}>
			<Stack gap="2" align="start">
				<D.Trigger as={Button} variant="secondary">
					Edit snippet
				</D.Trigger>
				<Text size="caption" tone="muted">
					{name()} · {shared() ? "Shared with workspace" : "Private"}
				</Text>
			</Stack>
			<D.Portal>
				<D.Overlay />
				<D.Positioner size="md">
					<D.Content size="md" data-cui-density="compact">
						<D.Header icon={<PenIcon />}>
							<D.Title>Edit snippet</D.Title>
							<D.CloseButton />
						</D.Header>
						<D.Description>
							Update the snippet details and sharing settings.
						</D.Description>
						<D.Body>
							<form
								id={formId}
								onSubmit={event => {
									event.preventDefault();
									const values = new FormData(event.currentTarget);
									setName(String(values.get("name")));
									setDescription(String(values.get("description")));
									setShared(values.has("shared"));
									setOpen(false);
								}}
							>
								<Stack gap="4">
									<D.Section title="Snippet details">
										<Stack gap="2" style={{ padding: "var(--cui-space-3)" }}>
											<TextField
												label="Name"
												name="name"
												defaultValue={name()}
												required
											/>
											<TextField
												label="Description"
												name="description"
												defaultValue={description()}
											/>
										</Stack>
									</D.Section>
									<D.Section title="Sharing">
										<div style={{ padding: "var(--cui-space-3)" }}>
											<Switch
												label="Share with workspace"
												name="shared"
												defaultChecked={shared()}
											/>
										</div>
									</D.Section>
								</Stack>
							</form>
						</D.Body>
						<D.Footer>
							<Button variant="secondary" onClick={() => setOpen(false)}>
								Cancel
							</Button>
							<Button variant="primary" type="submit" form={formId}>
								Save changes
							</Button>
						</D.Footer>
					</D.Content>
				</D.Positioner>
			</D.Portal>
		</D.Root>
	);
}
