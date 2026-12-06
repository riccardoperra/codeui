import { renderToString } from "@solidjs/web";
import { Dialog } from "../src/ready/dialog";
import { AlertDialog, Breadcrumbs, Drawer, Image, Meter, Statistic } from "../src";

it("renders labels, values, and image fallback during SSR", () => {
	const html = renderToString(() => (
		<>
			<Breadcrumbs items={[{ href: "/docs", label: "Docs" }, { label: "Exports" }]} />
			<Meter label="Storage used" value={64} />
			<Statistic label="Exports" value={128} trend={{ value: 0.12 }} />
			<Image>
				<Image.Img src="/preview.png" alt="Project preview" />
				<Image.Fallback>Preview unavailable</Image.Fallback>
			</Image>
		</>
	));
	expect(html).toContain('aria-current="page"');
	expect(html).toContain('aria-valuenow="64"');
	expect(html).toContain('data-cui="statistic-value"');
	expect(html).toContain("128");
	expect(html).toContain("Preview unavailable");
});

it("renders an initially open alert dialog and a closed drawer trigger during SSR", () => {
	const html = renderToString(() => (
		<>
			<AlertDialog defaultOpen>
				<AlertDialog.Portal>
					<AlertDialog.Content>
						<AlertDialog.Title>Disconnect?</AlertDialog.Title>
						<AlertDialog.CloseButton>Cancel</AlertDialog.CloseButton>
					</AlertDialog.Content>
				</AlertDialog.Portal>
			</AlertDialog>
			<Drawer>
				<Drawer.Trigger>Details</Drawer.Trigger>
				<Drawer.Portal>
					<Drawer.Content>Record details</Drawer.Content>
				</Drawer.Portal>
			</Drawer>
		</>
	));
	expect(html).toContain('role="alertdialog"');
	expect(html).toContain('aria-label="Cancel"');
	expect(html).toContain('data-cui="drawer-trigger"');
	expect(html).not.toContain("Record details");
});


it("keeps the normal dialog role when AlertDialog is imported", () => {
	const html = renderToString(() => (
		<Dialog defaultOpen title="Export settings">Export options</Dialog>
	));
	expect(html).toContain('role="dialog"');
	expect(html).not.toContain('role="alertdialog"');
});
