import { delay, members, nowString, paginate } from "../mocks/db";
import type { MemberSearchResult } from "../types";

export type MemberBackofficeSearchParams = {
  search?: string;
  page?: number;
  size?: number;
  sort?: string[];
};

export const searchMembers = async (
  params: MemberBackofficeSearchParams,
): Promise<MemberSearchResult> => {
  const keyword = params.search?.trim().toLowerCase() ?? "";
  const filtered = members.filter((member) => {
    if (!keyword) return true;

    return [member.memberId, member.nickname, member.phone, member.email]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword));
  });

  const { content, totalElements, totalPages, page, size, first, last } =
    paginate(filtered, params.page ?? 0, params.size ?? 10);

  return delay({
    createAt: nowString(),
    content,
    totalElements,
    totalPages,
    page,
    size,
    first,
    last,
  });
};
