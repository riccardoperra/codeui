import { ColorArea } from "@codeui/solid/color-area";
import { ColorField } from "@codeui/solid/color-field";
import { ColorPicker, parseColor, type Color } from "@codeui/solid/color-picker";
import { ColorSlider } from "@codeui/solid/color-slider";
import { createSignal, onCleanup, onSettled } from "solid-js";

export default function AccentPicker() {
	let group!: HTMLDivElement;
	const [color, setColor] = createSignal(parseColor("#0076cf"));

	onSettled(() => {
		const host = group.parentElement!;
		const sync = () => {
			const next = host.dataset.accent;
			if (next && next !== color().toString("hex")) setColor(parseColor(next));
		};
		sync();
		const observer = new MutationObserver(sync);
		observer.observe(host, { attributes: true, attributeFilter: ["data-accent"] });
		onCleanup(() => observer.disconnect());
	});

	function change(next: Color) {
		setColor(next);
		group.dispatchEvent(
			new CustomEvent("codeui-accent-change", {
				bubbles: true,
				detail: next.toString("hex"),
			}),
		);
	}

	return (
		<ColorPicker.Root ref={group} value={color()} onChange={change} defaultFormat="hex">
			<ColorPicker.Label>Accent</ColorPicker.Label>
			<ColorPicker.Trigger>
				<ColorPicker.SwatchWell>
					<ColorPicker.ValueSwatch />
				</ColorPicker.SwatchWell>
				<ColorPicker.ValueText />
			</ColorPicker.Trigger>
			<ColorPicker.Portal>
				<ColorPicker.Content>
					<ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" />
					<ColorSlider colorSpace="hsb" channel="hue" />
					<ColorPicker.Editor>
						<ColorField />
					</ColorPicker.Editor>
				</ColorPicker.Content>
			</ColorPicker.Portal>
		</ColorPicker.Root>
	);
}
