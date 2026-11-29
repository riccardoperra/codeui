import { Button, Popover, PopoverContent, PopoverTrigger } from "@codeui/solid";

export default function ComposeReady() {
	return (
		<Popover placement="bottom-start">
			<PopoverTrigger as={Button} variant="secondary">
				Line height
			</PopoverTrigger>
			<PopoverContent title="Line height" description="Space between lines of code.">
				1.5 fits most fonts.
			</PopoverContent>
		</Popover>
	);
}
