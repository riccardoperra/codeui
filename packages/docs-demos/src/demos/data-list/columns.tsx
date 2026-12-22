import { DataList } from "@codeui/solid/data-list";

export default function Demo() {
	return (
		<DataList layout="columns">
			<DataList.Item label="Highest">$412</DataList.Item>
			<DataList.Item label="Average">$186</DataList.Item>
			<DataList.Item label="Lowest">$12</DataList.Item>
		</DataList>
	);
}
