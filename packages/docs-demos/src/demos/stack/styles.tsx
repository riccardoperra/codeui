import { Badge, stackStyles } from "@codeui/solid";

export default function StackStylesDemo() {
	return (
		<ul
			class={stackStyles.root()} data-direction="row" data-align="center" data-gap="2"
			style={{ margin: "0", padding: "0", "list-style": "none" }}
		>
			<li>
				<Badge>PNG</Badge>
			</li>
			<li>
				<Badge>SVG</Badge>
			</li>
		</ul>
	);
}
