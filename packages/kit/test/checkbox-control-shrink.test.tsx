import { cleanup, render } from "@solidjs/testing-library";
import { Checkbox } from "../src/components/CheckBox/CheckBox";

afterEach(cleanup);

it.each(["xs", "sm", "md", "lg", "xl"] as const)(
	"keeps the %s box square when the description wraps",
	size => {
		const { container } = render(() => (
			<div style={{ width: "240px" }}>
				<Checkbox
					size={size}
					label="Show line numbers"
					description="Include line numbers in exported snippets, and keep them when the snippet is copied to the clipboard."
				/>
			</div>
		));
		const { width, height } = container
			.querySelector(".cui-checkbox-control")!
			.getBoundingClientRect();
		expect(height).toBeGreaterThan(0);
		expect(width).toBeCloseTo(height, 1);
	},
);
