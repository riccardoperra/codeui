import { createSignal } from "solid-js";
import { Stack, Button, Tooltip } from "@codeui/solid";

/** Open, with the content rendered under the trigger instead of on document.body. */
export default function TooltipAnatomy() {
	const [content, setContent] = createSignal<HTMLElement>();
	return (
		<Stack gap="1" align="center">
			<Tooltip content="Copy snippet" open mount={content()}>
				<Button variant="secondary">Copy</Button>
			</Tooltip>
			<div ref={setContent} />
		</Stack>
	);
}
