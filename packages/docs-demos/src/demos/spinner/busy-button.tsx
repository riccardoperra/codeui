import { Button, Spinner } from "@codeui/solid";

export default function Demo() {
	return (
		<Button variant="secondary" aria-busy="true" disabled leftIcon={<Spinner size="sm" />}>
			Exporting PNG
		</Button>
	);
}
