import { Tabs, TabsList, TabsHeader, TabsContent } from "@codeui/solid";
export default function Example() {
	return <Tabs defaultValue="code" variant="inline" orientation="vertical">
		<TabsList aria-label="Snippet details"><TabsHeader value="code">Code</TabsHeader><TabsHeader value="settings">Settings</TabsHeader><TabsHeader value="history" disabled>History</TabsHeader></TabsList>
		<TabsContent value="code">Your TypeScript snippet.</TabsContent><TabsContent value="settings">Font, theme, and export settings.</TabsContent><TabsContent value="history">Revision history.</TabsContent>
	</Tabs>;
}
