import { IconArrowNarrowDown, IconArrowNarrowUp, IconArrowsSort } from "@tabler/icons-react";
import { ReactNode, useState } from "react";

export interface PrxDataTableColumnProps {
  children?: ReactNode;
  width?: number | string;
  align?: "left" | "center" | "right";
  sort?: {
    key: string;
    handler: (direction: SortDirection) => void;
    template?: SortIconTemplateResolver;
  };
}
type SortDirection = "ASC" | "DESC" | "NONE";

function getNextSortDirection(direction: SortDirection): SortDirection {
  switch (direction) {
    case "ASC":
      return "DESC";
    case "DESC":
      return "NONE";
    case "NONE":
      return "ASC";
  }
}
export type SortIconTemplateResolver = (direction: SortDirection) => ReactNode;

const SORT_ICON_SIZE = 16;
const defaultSortIconTemplateResolver: SortIconTemplateResolver = (direction) => {
  switch (direction) {
    case "ASC":
      return <IconArrowNarrowUp size={SORT_ICON_SIZE} />;
    case "DESC":
      return <IconArrowNarrowDown size={SORT_ICON_SIZE} />;
    default:
      return <></>;
  }
};

export function Column({ children, width, align = "left", sort = undefined }: PrxDataTableColumnProps) {
  const [sortDirection, setSortDirection] = useState<SortDirection>("NONE");

  function handleSortRequest() {
    if (!!sort) {
      const nextSortDirection = getNextSortDirection(sortDirection);
      sort.handler(nextSortDirection);
      setSortDirection(nextSortDirection);
    }
  }

  return (
    <th
      style={{
        width,
        textAlign: align,
        border: "1px solid #e2e8f0",
        padding: "8px",
        fontWeight: "normal",
      }}
      onClick={handleSortRequest}
    >
      {children}
      {sort && sort.template ? sort.template(sortDirection) : defaultSortIconTemplateResolver(sortDirection)}
    </th>
  );
}
