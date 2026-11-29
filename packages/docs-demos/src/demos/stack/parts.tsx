import { Badge } from "@codeui/solid";
import * as S from "@codeui/solid/stack/parts";

export default function StackParts() {
	return (
		<S.Root direction="row" gap="2">
			<Badge>PNG</Badge>
			<Badge>SVG</Badge>
		</S.Root>
	);
}
