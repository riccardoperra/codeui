import { Stack, Button } from "@codeui/solid";
import * as P from "@codeui/solid/popover/parts";

export default function ComposeParts() {
	return (
		<P.Root placement="bottom-start">
			<P.Trigger as={Button} variant="secondary">
				Line height
			</P.Trigger>
			<P.Portal>
				<P.Content>
					<Stack direction="row" gap="0" align="center" justify="between">
						<P.Title>Line height</P.Title>
						<P.CloseButton aria-label="Close line height" />
					</Stack>
					<P.Description>Space between lines of code.</P.Description>
					<Stack direction="row" gap="2">
						<Button variant="secondary" size="sm">
							1.2
						</Button>
						<Button variant="secondary" size="sm">
							1.5
						</Button>
						<Button variant="secondary" size="sm">
							1.8
						</Button>
					</Stack>
				</P.Content>
			</P.Portal>
		</P.Root>
	);
}
