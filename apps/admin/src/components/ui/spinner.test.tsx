import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Spinner } from "./spinner";

test("dibuja un arco SVG real y conserva el rol de estado", () => {
	const html = renderToStaticMarkup(createElement(Spinner));

	expect(html).toContain("<circle");
	expect(html).toContain("stroke-dasharray");
	expect(html).toContain('role="status"');
	expect(html).toContain('aria-label="Loading"');
});
