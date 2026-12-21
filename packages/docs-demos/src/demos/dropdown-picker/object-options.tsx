import { createSignal } from "solid-js";
import { Button, DropdownPicker } from "@codeui/solid";

const currencies = [
	{ code: "EUR", name: "Euro", symbol: "€" },
	{ code: "GBP", name: "British pound", symbol: "£" },
	{ code: "JPY", name: "Japanese yen", symbol: "¥", disabled: true },
	{ code: "USD", name: "US dollar", symbol: "$" },
];

export default function CurrencyPicker() {
	const [currency, setCurrency] = createSignal(currencies[0]);
	return (
		<DropdownPicker.Root>
			<DropdownPicker.Trigger as={Button} variant="secondary">
				{currency().code}
			</DropdownPicker.Trigger>
			<DropdownPicker.Content
				title="Choose a currency"
				options={currencies}
				optionValue="code"
				optionTextValue={item => `${item.name} ${item.code}`}
				optionDisabled="disabled"
				value={currency()}
				onChange={setCurrency}
				renderOption={item => (
					<>
						<DropdownPicker.Leading>{item.symbol}</DropdownPicker.Leading>
						<DropdownPicker.ItemLabel>{item.name}</DropdownPicker.ItemLabel>
						<DropdownPicker.ItemDescription>{item.code}</DropdownPicker.ItemDescription>
					</>
				)}
			>
				<DropdownPicker.Search placeholder="Search by name or code…" />
				<DropdownPicker.Listbox />
				<DropdownPicker.Empty>No matching currency</DropdownPicker.Empty>
				<DropdownPicker.Footer>Japanese yen is unavailable.</DropdownPicker.Footer>
			</DropdownPicker.Content>
		</DropdownPicker.Root>
	);
}
