import { Statistic } from "@codeui/solid/statistic";
import { Stack } from "@codeui/solid/stack";

export default function Demo() {
	return (
		<Stack direction="row" gap="8" align="end" wrap>
			<Statistic size="sm" label="Elapsed" value="1h 18m" />
			<Statistic size="md" label="Elapsed" value="1h 18m" />
			<Statistic size="lg" label="Elapsed" value="1h 18m" />
		</Stack>
	);
}
