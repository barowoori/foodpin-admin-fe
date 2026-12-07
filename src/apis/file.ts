import { delay, registerFile } from "../mocks/db";

/** 목 모드: 업로드한 파일을 브라우저 메모리(blob URL)에 보관하고 fileId 를 돌려줍니다. */
export const saveFile = async (file: File): Promise<string> => {
  const fileId = registerFile(URL.createObjectURL(file));
  return delay(fileId, 300);
};
