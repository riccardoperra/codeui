import { Button, Popover, PopoverContent, PopoverTrigger } from "@codeui/solid";

export default function PopoverBordered() {
	return (
		<Popover placement="bottom-start">
			<PopoverTrigger as={Button} variant="secondary">
				Window style
			</PopoverTrigger>
			<PopoverContent variant="bordered" title="Window style" description="The frame drawn around the code.">
				macOS, Windows, or no frame.
			</PopoverContent>
		</Popover>
	);
}
