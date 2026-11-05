import { IconChevronLeft, IconChevronRightFilled } from "@tabler/icons-react";
import { CSSProperties } from "react";
const IconSize = 22;
const IconStyles: CSSProperties = {
  color: "#64748b",
  cursor: "pointer",
};

interface PaginationProps {
  offset: number;
  size: number;
  hasNext: boolean;
  hasPrevious: boolean;
  onNext?: () => void;
  onPrevious?: () => void;
}
export function Pagination(props: PaginationProps) {
  function handleNext() {
    if (!!props.onNext) {
      props.onNext();
    }
  }

  function handlePrevious() {
    if (!!props.onPrevious) {
      props.onPrevious();
    }
  }
  return (
    <div style={{ width: "100%", textAlign: "center", display: "flex" }}>
      <div
        style={{
          flex: 1,
          width: "100%",
          textAlign: "center",
          border: "1px solid #e2e8f0",
          padding: "8px",
          display: "flex",
          alignContent: "center",
          justifyContent: "center",
          alignItems: "center",
          justifyItems: "center",
          flexWrap: "nowrap",
          height: "28px",
          background: "#f8fafc",
        }}
      >
        {props.hasPrevious && <IconChevronLeft style={IconStyles} size={IconSize} onClick={handlePrevious} />}
        <span
          style={{
            minWidth: "48px",
            color: "#64748b",
          }}
        >
          {props.offset + 1}
        </span>
        {props.hasNext && <IconChevronRightFilled style={IconStyles} size={IconSize} onClick={handleNext} />}
      </div>
    </div>
  );
}
