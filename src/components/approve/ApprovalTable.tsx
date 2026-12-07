import { Pagination, TableCountControl } from "../../components";
import type { ApprovalTableRow } from "../../types";
import { TableHeaderWrapper } from "./table";
import { TableRow } from "./table";

const TABLE_GRID_CLASS =
  "grid w-full grid-cols-[32px_72px_92px_100px_64px_minmax(80px,1fr)_76px_64px_84px_76px_76px_64px] items-center gap-x-2.5 text-center text-ui-xs leading-tight [&>span]:min-w-0 [&>span]:overflow-visible [&>span]:whitespace-pre-line [&>span]:break-all";

type ApprovalTableProps = {
  items: ApprovalTableRow[];
  totalCount?: number;
  pageSize: number;
  onPageSizeChange: (next: number) => void;
  totalPages: number;
  currentPage: number;
  onPageChange: (nextPage: number) => void;
  isFetching?: boolean;
};

function ApprovalTable({
  items,
  totalCount = items.length,
  pageSize,
  onPageSizeChange,
  totalPages,
  currentPage,
  onPageChange,
  isFetching = false,
}: ApprovalTableProps) {
  return (
    <section className="mt-8">
      <TableCountControl
        totalCount={totalCount}
        pageSize={pageSize}
        onPageSizeChange={onPageSizeChange}
        className="mb-3"
      />

      <div className="border-border-control bg-bg-control shadow-card overflow-x-auto rounded-xl border">
        {/* 화면이 좁으면 잘리지 않고 가로 스크롤되도록 최소 너비 지정 */}
        <div className="min-w-[1024px]">
        <TableHeaderWrapper gridClassName={TABLE_GRID_CLASS}>
          <span>번호</span>
          <span>닉네임</span>
          <span>휴대폰번호</span>
          <span>사업자등록번호</span>
          <span>대표자 성명</span>
          <span>상호</span>
          <span>개업일자</span>
          <span>이미지</span>
          <span>승인상태</span>
          <span>요청일시</span>
          <span>처리일시</span>
          <span>관리</span>
        </TableHeaderWrapper>

        {isFetching ? (
          <div className="border-border-control text-fg-muted border-b py-10 text-center text-sm">
            데이터를 불러오는 중입니다.
          </div>
        ) : items.length === 0 ? (
          <div className="border-border-control text-fg-muted border-b py-10 text-center text-sm">
            조회 결과가 없습니다.
          </div>
        ) : (
          items.map((row) => (
            <div
              key={`${row.truckId}-${row.no}`}
              className="border-border-control text-fg-primary hover:bg-bg-app border-b p-3.25 transition-colors last:border-b-0"
            >
              <div className={TABLE_GRID_CLASS}>
                <TableRow item={row} />
              </div>
            </div>
          ))
        )}
        </div>
      </div>

      <Pagination
        totalPages={totalPages}
        currentPage={currentPage}
        onPageChange={onPageChange}
        disabled={isFetching}
        className="mt-5"
      />
    </section>
  );
}

export default ApprovalTable;
