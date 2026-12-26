type Oklch = { l: number; c: number; h: number; alpha: number };

const toLinear = (channel: number) => {
	const c = channel / 255;
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export function hexToOklch(hex: string): Oklch {
	const digits = hex.replace("#", "");
	const full = digits.length <= 4 ? [...digits].map(d => d + d).join("") : digits;
	const [r, g, b] = [0, 2, 4].map(i => toLinear(parseInt(full.slice(i, i + 2), 16)));
	const alpha = full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : 1;
	const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	const l = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
	const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
	const bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
	return { l, c: Math.hypot(a, bb), h: (Math.atan2(bb, a) * 180) / Math.PI, alpha };
}

export function colorOffset(source: string, target: string): Oklch {
	const from = hexToOklch(source);
	const to = hexToOklch(target);
	const hue = ((to.h - from.h + 540) % 360) - 180;
	return {
		l: Number((to.l - from.l).toFixed(4)),
		c: Number((to.c - from.c).toFixed(4)),
		h: Number(hue.toFixed(2)),
		alpha: Number(to.alpha.toFixed(3)),
	};
}
