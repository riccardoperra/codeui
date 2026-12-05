import { ColorArea } from "@codeui/solid/color-area";
import { ColorField } from "@codeui/solid/color-field";
import { ColorPicker, parseColor } from "@codeui/solid/color-picker";
import { ColorSlider } from "@codeui/solid/color-slider";

export default function Demo() {
	return (
		<ColorPicker.Root open defaultValue={parseColor("#0076cf")} name="accent">
			<ColorPicker.Label>Accent</ColorPicker.Label>
			<ColorPicker.Trigger>
				<ColorPicker.SwatchWell>
					<ColorPicker.ValueSwatch />
				</ColorPicker.SwatchWell>
				<ColorPicker.ValueText />
			</ColorPicker.Trigger>
			<ColorPicker.Content onOpenAutoFocus={event => event.preventDefault()}>
				<ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" />
				<ColorSlider colorSpace="hsb" channel="hue" />
				<ColorSlider channel="alpha" />
				<ColorPicker.Editor>
					<ColorField />
					<ColorPicker.FormatTrigger />
				</ColorPicker.Editor>
			</ColorPicker.Content>
			<ColorPicker.HiddenInput />
		</ColorPicker.Root>
	);
}
