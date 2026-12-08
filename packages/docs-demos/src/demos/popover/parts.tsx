import { Stack, Button } from "@codeui/solid";
import * as P from "@codeui/solid/popover/parts";

export default function PopoverParts() {
	return (
		<P.Root placement="bottom-start" gutter={10}>
			<P.Trigger as={Button} variant="secondary">
				What's new
			</P.Trigger>
			<P.Portal>
				<P.Content variant="bordered">
					<P.Arrow />
					<Stack direction="row" gap="0" align="center" justify="between">
						<P.Title>New export panel</P.Title>
						<P.CloseButton aria-label="Close what's new" />
					</Stack>
					<P.Description>Export styles now live next to the preview.</P.Description>
				</P.Content>
			</P.Portal>
		</P.Root>
	);
}
