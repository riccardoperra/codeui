import { cleanup, render } from "@solidjs/testing-library";
import { Tabs, TabsContent, TabsHeader, TabsList } from "../src/components/Tabs/Tabs";

afterEach(cleanup);

it.each(["default", "inline"] as const)(
	"styles %s tab headers without a page reset",
	variant => {
		const { getByRole } = render(() => (
			<div style={{ "font-family": "monospace" }}>
				<Tabs variant={variant} defaultValue="code">
					<TabsList aria-label="Snippet details">
						<TabsHeader value="code">Code</TabsHeader>
						<TabsHeader value="settings">Settings</TabsHeader>
					</TabsList>
					<TabsContent value="code">Your TypeScript snippet.</TabsContent>
					<TabsContent value="settings">Font and theme settings.</TabsContent>
				</Tabs>
			</div>
		));

		for (const name of ["Code", "Settings"]) {
			const header = getComputedStyle(getByRole("tab", { name }));
			expect(header.appearance).toBe("none");
			expect(header.backgroundColor).toBe("rgba(0, 0, 0, 0)");
			expect(header.borderTopWidth).toBe("0px");
			expect(header.fontFamily).toBe("monospace");
		}
	},
);
