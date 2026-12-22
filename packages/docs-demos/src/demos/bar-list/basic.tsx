import { BarList } from "@codeui/solid/bar-list";

export default function Demo() {
	return (
		<BarList
			label="Top pages"
			items={[
				{ label: "/pricing", value: 4820, href: "#pricing" },
				{ label: "/docs/installation", value: 3110, href: "#installation" },
				{ label: "/blog/how-we-cut-export-time-in-half", value: 1240, href: "#blog" },
				{ label: "/changelog", value: 96, href: "#changelog" },
			]}
		/>
	);
}
