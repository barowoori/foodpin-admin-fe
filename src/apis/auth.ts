import { delay } from "../mocks/db";

interface LoginTokens {
  accessToken: string;
  refreshToken: string;
}

export interface MemberInfo {
  nickname: string;
  imageId: string | null;
  image: string | null;
}

/** 목 모드: 카카오 대신 콜백 페이지("/")로 바로 이동해 로그인 처리합니다. */
export function getKakaoLoginUrl() {
  return "/?code=mock-kakao-code";
}

export async function loginWithKakaoCode(code: string): Promise<LoginTokens> {
  return delay({
    accessToken: `mock-access-token-${code}`,
    refreshToken: `mock-refresh-token-${code}`,
  });
}

export const getInfo = async (): Promise<MemberInfo> => {
  return delay({
    nickname: "푸드핀 관리자",
    imageId: null,
    image: null,
  });
};
