import { Button } from "@codeui/solid";
import * as P from "@codeui/solid/popover/parts";

export default function ComposeParts() {
	return (
		<P.Root placement="bottom-start">
			<P.Trigger as={Button} variant="secondary">
				Line height
			</P.Trigger>
			<P.Portal>
				<P.Content>
					<div style={{ display: "flex", "align-items": "center", "justify-content": "space-between" }}>
						<P.Title>Line height</P.Title>
						<P.CloseButton aria-label="Close line height" />
					</div>
					<P.Description>Space between lines of code.</P.Description>
					<div style={{ display: "flex", gap: "8px" }}>
						<Button variant="secondary" size="sm">
							1.2
						</Button>
						<Button variant="secondary" size="sm">
							1.5
						</Button>
						<Button variant="secondary" size="sm">
							1.8
						</Button>
					</div>
				</P.Content>
			</P.Portal>
		</P.Root>
	);
}
