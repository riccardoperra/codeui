import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { usePopoverContext } from "@kobalte/core/popover";
import type { ComboboxRootOptions } from "@kobalte/core/combobox";
import { createContext, createMemo, createUniqueId, Show, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { CheckIcon } from "../../icons/CheckIcon";
import { SearchIcon } from "../../icons/SearchIcon";
import * as P from "../../parts/command-menu";
import * as Popover from "../../parts/popover";
import { mergeClasses } from "../../utils/css";

export type DropdownPickerContentProps<T> = Pick<
	ComboboxRootOptions<T, never>,
	"optionValue" | "optionTextValue" | "optionDisabled"
> & {
	options: readonly T[];
	value?: Exclude<T, null> | null;
	onChange: (option: T) => void;
	renderOption?: (option: T) => JSX.Element;
	title: string;
	children: JSX.Element;
	class?: string;
	mount?: HTMLElement;
	"data-cui-density"?: "compact" | "comfortable" | "touch";
};

const TitleId = createContext<string>();

function Root(props: Popover.RootProps) {
	return <Popover.Root {...props} placement={props.placement ?? "bottom-start"} />;
}

function Content<T>(props: DropdownPickerContentProps<T>) {
	const popover = usePopoverContext();
	const titleId = createUniqueId();
	const options = createMemo(() => [...props.options]);
	const selectedKey = createMemo(() => {
		const value = props.value;
		if (value == null) return;
		const key = props.optionValue;
		return String(
			key == null ? value : typeof key === "function" ? key(value) : value[key],
		);
	});
	return (
		<Popover.Portal mount={props.mount}>
			<Popover.Content
				class={mergeClasses("cui-dropdown-picker-content", props.class)}
				data-cui-density={props["data-cui-density"]}
				aria-labelledby={titleId}
			>
				<span id={titleId} class="cui-commandmenu-title">
					{props.title}
				</span>
				<TitleId value={titleId}>
					<P.Engine<T>
						options={options()}
						optionValue={props.optionValue}
						optionTextValue={props.optionTextValue}
						optionDisabled={props.optionDisabled}
						defaultFilter="contains"
						restoreFocusKey={selectedKey}
						onSelect={option => {
							popover.close();
							props.onChange(option);
						}}
						itemComponent={({ item }) => {
							const selected = () => item.key === selectedKey();
							return (
								<P.Item
									item={item}
									aria-selected={selected() ? "true" : "false"}
									aria-label={item.textValue}
								>
									{props.renderOption ? (
										props.renderOption(item.rawValue)
									) : (
										<P.ItemLabel>{item.textValue}</P.ItemLabel>
									)}
									<Show when={selected()}>
										<P.ItemIndicator forceMount>
											<CheckIcon />
										</P.ItemIndicator>
									</Show>
								</P.Item>
							);
						}}
					>
						{props.children}
					</P.Engine>
				</TitleId>
			</Popover.Content>
		</Popover.Portal>
	);
}

function Search(props: PolymorphicProps<"input", P.SearchInputProps>) {
	const title = useContext(TitleId);
	return (
		<P.Search>
			<SearchIcon />
			<P.SearchInput aria-labelledby={title} {...props} />
		</P.Search>
	);
}

function Listbox(props: PolymorphicProps<"ul", P.ListboxProps>) {
	const title = useContext(TitleId);
	return <P.Listbox aria-labelledby={title} {...props} />;
}

export const DropdownPicker = {
	Root,
	Trigger: Popover.Trigger,
	Content,
	Search,
	Listbox,
	Leading: P.Leading,
	ItemLabel: P.ItemLabel,
	ItemDescription: P.ItemDescription,
	Empty: P.Empty,
	Footer: P.Footer,
};
