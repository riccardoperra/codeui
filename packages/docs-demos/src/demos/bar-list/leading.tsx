import { Avatar } from "@codeui/solid/avatar";
import { BarList } from "@codeui/solid/bar-list";

const cost = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 0,
});

export default function Demo() {
	return (
		<BarList
			label="Cost by person"
			format={cost.format}
			items={[
				{
					label: "Ada Moretti",
					value: 1840,
					leading: <Avatar size="xs" name="Ada Moretti" identifier="ada" />,
				},
				{
					label: "Noor Haddad",
					value: 920,
					leading: <Avatar size="xs" name="Noor Haddad" identifier="noor" />,
				},
				{
					label: "Sam Okoro",
					value: 310,
					leading: <Avatar size="xs" name="Sam Okoro" identifier="sam" />,
				},
			]}
		/>
	);
}
