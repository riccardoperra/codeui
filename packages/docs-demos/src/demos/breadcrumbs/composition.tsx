import { Breadcrumbs } from "@codeui/solid/breadcrumbs";

export default function Demo() {
	return (
		<Breadcrumbs
			aria-label="Workspace location"
			separator="›"
			items={[
				{ label: "Docs", href: "/docs" },
				{ label: "Components", href: "/docs/components" },
				{ label: "Breadcrumbs" },
			]}
		/>
	);
}
