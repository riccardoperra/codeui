import { Image } from "@codeui/solid/image";

export default function Demo() {
	return (
		<Image>
			<Image.Img src="/missing-preview.png" alt="Project preview" />
			<Image.Fallback>Preview unavailable</Image.Fallback>
		</Image>
	);
}
