import { Breadcrumbs } from "@codeui/solid/breadcrumbs";

export default function Demo() {
	return (
		<Breadcrumbs items={[{ label: "Docs", href: "/docs" }, { label: "Components" }]} />
	);
}
