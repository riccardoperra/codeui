import { DataList } from "@codeui/solid/data-list";

export default function Demo() {
	return (
		<DataList>
			<DataList.Item label="Region">Frankfurt</DataList.Item>
			<DataList.Item label="Memory">512 MB</DataList.Item>
			<DataList.Item label="Last deploy">2 hours ago</DataList.Item>
		</DataList>
	);
}
