import type { ReactNode } from "react";

type TableHeaderWrapperProps = {
  children: ReactNode;
  gridClassName: string;
};

function TableHeaderWrapper({
  children,
  gridClassName,
}: TableHeaderWrapperProps) {
  return (
    <div className="border-border-control bg-bg-subtle text-fg-subtle border-b p-3.25 font-semibold">
      <div className={gridClassName}>{children}</div>
    </div>
  );
}

export default TableHeaderWrapper;
