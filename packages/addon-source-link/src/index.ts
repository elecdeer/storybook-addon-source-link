import { definePreviewAddon } from "storybook/internal/csf";
import * as addonAnnotations from "./preview";
import type { SourceLinkParameter } from "./types";

export * from "./linkUtil";
export type { ResolveContext, SourceLinkParameter } from "./types";

/**
 * Creates the preview addon entry for CSF Next (`definePreview({ addons: [sourceLink()] })`).
 */
export default () =>
  definePreviewAddon<{ parameters: { sourceLink?: SourceLinkParameter } }>(addonAnnotations);
