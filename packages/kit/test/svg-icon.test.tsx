import { cleanup, render } from "@solidjs/testing-library";
import { SvgIcon } from "../src/icons/SvgIcon";

afterEach(cleanup);

it("preserves caller styles with the default icon size and explicit sizes", () => {
	const { container } = render(() => (
		<>
			<SvgIcon style={{ opacity: 0.6 }}><path /></SvgIcon>
			<SvgIcon size="20px" style="opacity: 0.6"><path /></SvgIcon>
			<SvgIcon size="14px" style={{ opacity: 0.6 }}><path /></SvgIcon>
		</>
	));
	const icons = Array.from(container.querySelectorAll("svg"), icon => getComputedStyle(icon));
	expect(icons.map(icon => icon.opacity)).toEqual(["0.6", "0.6", "0.6"]);
	expect(icons.map(icon => icon.width)).toEqual(["16px", "20px", "14px"]);
	expect(icons.map(icon => icon.height)).toEqual(["16px", "20px", "14px"]);
});
