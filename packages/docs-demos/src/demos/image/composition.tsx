import { Image } from "@codeui/solid/image";

const preview =
	"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='90'%3E%3Crect width='160' height='90' fill='%236989a3'/%3E%3C/svg%3E";

export default function Demo() {
	return (
		<Image>
			<Image.Img src={preview} alt="Project preview" />
			<Image.Fallback>Preview unavailable</Image.Fallback>
		</Image>
	);
}
