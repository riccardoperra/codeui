import { Pagination } from "@codeui/solid";
export default function Boundaries() {
	return <div><p>First page</p><Pagination pages={12} initialPage={1} maxPages={3} showFirst showLast /><p>Last page</p><Pagination pages={12} initialPage={12} maxPages={3} showFirst showLast /><p>One page</p><Pagination pages={1} showFirst showLast /></div>;
}
