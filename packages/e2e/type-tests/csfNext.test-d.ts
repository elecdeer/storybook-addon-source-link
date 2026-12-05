/**
 * Type tests for the CSF Next (`definePreview`) integration of the addon.
 *
 * These assertions are evaluated by `tsc --noEmit` (`pnpm run type-check`) against the built
 * package, so they verify the types that users actually receive.
 */
import { definePreview } from "@storybook/react-vite";
import sourceLink, { type SourceLinkParameter } from "storybook-addon-source-link";
import type { Preview, Renderer, StoryAnnotations } from "storybook/internal/csf";
import { describe, expectTypeOf, test } from "vite-plus/test";

const previewWithAddon = definePreview({ addons: [sourceLink()] });
const previewWithoutAddon = definePreview({ addons: [] });

type MetaParameters<P extends { meta: (...args: never[]) => unknown }> = NonNullable<
  Parameters<P["meta"]>[0]["parameters"]
>;

// `meta.story()` is overloaded and generic, so its parameter type cannot be read with `Parameters`.
// Read the renderer from the meta instead and build the story annotations from it.
type StoryParameters<M extends { preview: unknown }> = M extends {
  preview: Preview<infer TRenderer extends Renderer>;
}
  ? NonNullable<StoryAnnotations<TRenderer>["parameters"]>
  : never;

const metaWithAddon = previewWithAddon.meta({});

describe("CSF Next", () => {
  test("the addon factory can be passed to definePreview", () => {
    expectTypeOf(sourceLink).toBeFunction();
    expectTypeOf(sourceLink).parameters.toEqualTypeOf<[]>();
  });

  test("the sourceLink parameter of meta is typed when the addon is registered", () => {
    expectTypeOf<MetaParameters<typeof previewWithAddon>["sourceLink"]>().toEqualTypeOf<
      SourceLinkParameter | undefined
    >();
  });

  test("the sourceLink parameter of story is typed when the addon is registered", () => {
    expectTypeOf<StoryParameters<typeof metaWithAddon>["sourceLink"]>().toEqualTypeOf<
      SourceLinkParameter | undefined
    >();
  });

  test("an invalid sourceLink parameter is rejected when the addon is registered", () => {
    expectTypeOf<{ sourceLink: { links: number } }>().not.toExtend<
      MetaParameters<typeof previewWithAddon>
    >();
    expectTypeOf<{ sourceLink: { links: { foo: { href: string } } } }>().not.toExtend<
      MetaParameters<typeof previewWithAddon>
    >();
  });

  test("a valid sourceLink parameter is accepted when the addon is registered", () => {
    expectTypeOf<{
      sourceLink: {
        links: {
          static: { label: string; href: string };
          resolvable: () => { label: string; href: string; type: "copy" };
          disabled: () => undefined;
        };
      };
    }>().toExtend<MetaParameters<typeof previewWithAddon>>();
  });

  test("the sourceLink parameter is untyped when the addon is not registered", () => {
    expectTypeOf<MetaParameters<typeof previewWithoutAddon>["sourceLink"]>().toBeAny();
  });
});
