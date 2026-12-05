import { CheckIcon, CopyIcon, JumpToIcon } from "@storybook/icons";
import React, { memo, type ReactNode, useCallback, useMemo, useState } from "react";
import { ActionList, Button, PopoverProvider } from "storybook/internal/components";
import { STORY_CHANGED } from "storybook/internal/core-events";
import type { API_LeafEntry } from "storybook/internal/types";
import { useChannel, useStorybookApi } from "storybook/manager-api";
import { styled } from "storybook/theming/emotion";
import type { LinkEntry } from "../types";
import { resolveLinks } from "./resolveParameter";
import { isIconName, StorybookIcon } from "./StorybookIcon";

const ColoredCopyIcon = styled(CopyIcon)`
  fill: ${({ theme }) => theme.color.dark};
`;

const ColoredCheckIcon = styled(CheckIcon)`
  fill: ${({ theme }) => theme.color.dark};
`;

/**
 * A link entry converted into the shape rendered as an item of the popover menu.
 */
type MenuItem = {
  id: string;
  title: string;
  icon: ReactNode;
  right?: ReactNode;
  order: number;
} & ({ onClick: () => void } | { href: string; target: string | undefined });

const checkIsStaticBuild = (): boolean => {
  try {
    // @ts-expect-error storybook sets window.CONFIG_TYPE
    return window.CONFIG_TYPE !== "DEVELOPMENT";
  } catch {
    console.warn(
      "[storybook-addon-source-link] window.CONFIG_TYPE is not defined. The value of isStaticBuild may be incorrect.",
    );
    return process.env.NODE_ENV === "production";
  }
};

/**
 * Renders the content shared by both clickable and link menu items.
 */
const MenuItemContent = ({ item }: { item: MenuItem }) => (
  <>
    {item.icon && <ActionList.Icon>{item.icon}</ActionList.Icon>}
    <ActionList.Text>{item.title}</ActionList.Text>
    {item.right && <ActionList.Icon>{item.right}</ActionList.Icon>}
  </>
);

export const Tool = memo(function MyAddonSelector() {
  const rootPath = process.env.SOURCE_LINK_PROJECT_ROOT_PATH ?? "";
  const isStaticBuild = checkIsStaticBuild();

  const api = useStorybookApi();
  const storyData = api.getCurrentStoryData() as API_LeafEntry | undefined;

  const [linksData, setLinksData] = useState<(LinkEntry & { id: string })[] | undefined>();
  const [copyClickedLink, setCopyClickedLink] = useState<string>();

  useChannel({
    [STORY_CHANGED]: () => {
      setLinksData(undefined);
    },
  });

  const onOpenPopover = useCallback(() => {
    setCopyClickedLink(undefined);
    if (!storyData) return;
    if (linksData) return;

    resolveLinks({
      rootPath,
      isStaticBuild,
      type: storyData.type,
      importPath: storyData.importPath,
      id: storyData.id,
      title: storyData.title,
      name: storyData.name,
      tags: storyData.tags,
    }).then((link) => {
      setLinksData(link);
    });
  }, [rootPath, isStaticBuild, storyData, linksData]);

  const items = useMemo((): MenuItem[] | undefined => {
    return linksData
      ?.map((item): MenuItem => {
        const icon = item.icon && isIconName(item.icon) && <StorybookIcon name={item.icon} />;
        if (item.type === "editor") {
          return {
            id: item.id,
            title: item.label,
            onClick: () => {
              api.openInEditor({
                file: item.href,
              });
            },
            icon,
            order: item.order ?? 0,
          };
        }
        if (item.type === "copy") {
          const clicked = !!copyClickedLink;
          return {
            id: item.id,
            title: item.label,
            onClick: () => {
              navigator.clipboard.writeText(item.href);
              if (!clicked) {
                setCopyClickedLink(item.id);
              }
            },
            icon,
            right: clicked ? <ColoredCheckIcon /> : <ColoredCopyIcon />,
            order: item.order ?? 0,
          };
        }

        return {
          id: item.id,
          title: item.label,
          href: item.href,
          target: (item.type ?? "linkBlank") === "linkBlank" ? "_blank" : undefined,
          icon,
          order: item.order ?? 0,
        };
      })
      .sort((a, b) => {
        if (a.order === b.order) {
          return a.title.localeCompare(b.title);
        }
        return a.order - b.order;
      });
  }, [linksData, copyClickedLink]);

  return (
    <PopoverProvider
      ariaLabel="Source links"
      placement="top"
      padding={0}
      onVisibleChange={(visible) => {
        if (visible) {
          onOpenPopover();
        }
      }}
      popover={
        <ActionList>
          {items?.map((item) => (
            <ActionList.Item key={item.id}>
              {"href" in item ? (
                <ActionList.Link
                  ariaLabel={false}
                  href={item.href}
                  target={item.target}
                  rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
                >
                  <MenuItemContent item={item} />
                </ActionList.Link>
              ) : (
                <ActionList.Action ariaLabel={false} onClick={item.onClick}>
                  <MenuItemContent item={item} />
                </ActionList.Action>
              )}
            </ActionList.Item>
          ))}
        </ActionList>
      }
    >
      <Button key="open-source-file" variant="ghost" padding="small" ariaLabel="Open source file">
        <JumpToIcon />
      </Button>
    </PopoverProvider>
  );
});
