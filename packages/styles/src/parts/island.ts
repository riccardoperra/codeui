import { content, root } from "../components/Island/Island.css";

export const islandParts = { root: "island", content: "island-content" } as const;
export type IslandPart = keyof typeof islandParts;
export const islandStyles = { root, content };
