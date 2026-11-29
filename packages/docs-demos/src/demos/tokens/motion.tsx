import { tokens } from "@codeui/solid";
import { TokenTable, cssNames } from "./token-table";

export default function TokensMotion() {
	return <TokenTable kind="value" names={cssNames(tokens.motion)} />;
}
