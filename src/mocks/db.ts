/**
 * 인메모리 목 데이터베이스.
 * API 서버 없이 화면을 돌려보기 위한 데이터로, 새로고침하면 처음 상태로 돌아갑니다.
 */
import type {
  ApprovalStatus,
  EventItem,
  EventType,
  MemberSearchItem,
  PriceRange,
  SaleType,
  TruckBodyType,
  TruckColor,
  TruckDocumentItem,
  TruckPaymentMethod,
  TruckProofIssuanceType,
  TruckType,
  TruckTypeCode,
} from "../types";
import {
  createBusinessRegistrationImage,
  createEventImage,
  createMenuImage,
  createTruckImage,
} from "./images";

/* ------------------------------------------------------------------ */
/* 공통 유틸                                                            */
/* ------------------------------------------------------------------ */

/** 매번 같은 데이터가 나오도록 고정 시드 난수 사용 */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const random = createRandom(20261207);

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(random() * list.length)];
}

function pickMany<T>(list: readonly T[], min: number, max: number): T[] {
  const count = min + Math.floor(random() * (max - min + 1));
  const shuffled = [...list].sort(() => random() - 0.5);
  return shuffled.slice(0, Math.min(count, list.length));
}

function pad(value: number, length = 2) {
  return String(value).padStart(length, "0");
}

export function toDateString(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toDateTimeString(date: Date) {
  return `${toDateString(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function addDays(base: Date, days: number) {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next;
}

function randomTime(base: Date) {
  const next = new Date(base);
  next.setHours(8 + Math.floor(random() * 12), Math.floor(random() * 60), Math.floor(random() * 60));
  return next;
}

const TODAY = new Date();
TODAY.setHours(0, 0, 0, 0);

let idSequence = 1000;
export function nextId(prefix: string) {
  idSequence += 1;
  return `${prefix}-${idSequence}`;
}

/* ------------------------------------------------------------------ */
/* 파일 저장소 (fileId → 이미지 경로)                                   */
/* ------------------------------------------------------------------ */

const fileStore = new Map<string, string>();

export function registerFile(path: string, id = nextId("file")) {
  fileStore.set(id, path);
  return id;
}

export function resolveFilePath(fileId: string) {
  return fileStore.get(fileId) ?? null;
}

export function resolvePhotos(fileIds: string[]) {
  return fileIds
    .map((id) => ({ id, path: resolveFilePath(id) }))
    .filter((photo): photo is { id: string; path: string } => Boolean(photo.path));
}

/* ------------------------------------------------------------------ */
/* 지역 / 카테고리                                                       */
/* ------------------------------------------------------------------ */

export type MockRegion = {
  code: string;
  /** 상위(도/광역시) 코드 — 지역 필터에서 상위 선택 시 매칭용 */
  parentCode: string;
  /** 화면 표기용 "서울 강남구" 형태 */
  name: string;
};

export const MOCK_REGIONS: MockRegion[] = [
  { code: "GU23", parentCode: "SI101", name: "서울 강남구" },
  { code: "GU14", parentCode: "SI101", name: "서울 마포구" },
  { code: "GU4", parentCode: "SI101", name: "서울 성동구" },
  { code: "GU24", parentCode: "SI101", name: "서울 송파구" },
  { code: "GU19", parentCode: "SI101", name: "서울 영등포구" },
  { code: "GU34", parentCode: "SI102", name: "부산 해운대구" },
  { code: "GU51", parentCode: "SI104", name: "인천 연수구" },
  { code: "GU64", parentCode: "SI106", name: "대전 유성구" },
  { code: "SI313", parentCode: "DO2", name: "경기 수원시" },
  { code: "SI312", parentCode: "DO2", name: "경기 성남시" },
  { code: "SI302", parentCode: "DO2", name: "경기 고양시" },
  { code: "SI203", parentCode: "DO1", name: "강원 강릉시" },
  { code: "SI399", parentCode: "DO6", name: "전북 전주시" },
  { code: "SI435", parentCode: "DO9", name: "제주 제주시" },
];

export function findRegion(code: string): MockRegion {
  return (
    MOCK_REGIONS.find((region) => region.code === code) ?? {
      code,
      parentCode: code,
      name: code,
    }
  );
}

export function matchesRegion(regionCodes: string[], filterCode: string) {
  return regionCodes.some((code) => {
    const region = findRegion(code);
    return region.code === filterCode || region.parentCode === filterCode;
  });
}

export const CATEGORY_NAMES: Record<string, string> = {
  C01: "한식",
  C02: "양식",
  C03: "일식",
  C04: "중식",
  C05: "분식",
  C06: "세계음식",
  C07: "기타",
};

/* ------------------------------------------------------------------ */
/* 회원                                                                 */
/* ------------------------------------------------------------------ */

const FAMILY_NAMES = ["김", "이", "박", "최", "정", "강", "조", "윤", "장", "임", "한", "오", "서", "신"];
const GIVEN_NAMES = ["민준", "서연", "지훈", "유진", "현우", "수빈", "지민", "도현", "하은", "준서", "예린", "태윤", "소율", "건우"];
const NICK_PREFIX = ["달리는", "오늘도", "골목", "행복", "소담", "바삭한", "한입", "든든", "따끈", "고소한", "새콤", "달콤"];
const NICK_SUFFIX = ["키친", "한끼", "트럭", "분식차", "푸드", "오후", "스테이션", "식탁", "포차", "카페"];

function randomPhone() {
  return `010${pad(Math.floor(random() * 10000), 4)}${pad(Math.floor(random() * 10000), 4)}`;
}

const memberRealNames = new Map<string, string>();

export const members: MemberSearchItem[] = Array.from({ length: 32 }, (_, index) => {
  const memberId = `member-${pad(index + 1, 3)}`;
  memberRealNames.set(memberId, `${pick(FAMILY_NAMES)}${pick(GIVEN_NAMES)}`);

  return {
    memberId,
    nickname: `${pick(NICK_PREFIX)}${pick(NICK_SUFFIX)}${index > 20 ? index : ""}`,
    phone: randomPhone(),
    email: `user${index + 1}@foodpin.kr`,
    socialLoginType: index % 4 === 0 ? "APPLE" : "KAKAO",
  };
});

/** 대표자 성명으로 쓰는 실명 (닉네임과 별개) */
export function realNameOf(member: MemberSearchItem) {
  return memberRealNames.get(member.memberId) ?? member.nickname ?? "-";
}

export function findMember(memberId: string) {
  return members.find((member) => member.memberId === memberId) ?? null;
}

/* ------------------------------------------------------------------ */
/* 푸드트럭                                                              */
/* ------------------------------------------------------------------ */

export type MockMenu = {
  id: string;
  name: string;
  price: number;
  description: string;
  fileIds: string[];
};

export type MockBusinessDocument = {
  documentId: string;
  businessNumber: string;
  businessName: string;
  representativeName: string;
  openingDate: string;
  fileIds: string[];
  status: ApprovalStatus;
  rejectionReason: string | null;
  requestedAt: string;
  processedAt: string | null;
};

export type MockTruck = {
  id: string;
  ownerMemberId: string;
  name: string;
  description: string;
  electricityUsage: boolean;
  gasUsage: boolean;
  selfGenerationAvailability: boolean;
  photoFileIds: string[];
  truckColors: TruckColor[];
  bodyType: TruckBodyType;
  isCatering: boolean;
  types: TruckTypeCode[];
  paymentMethods: TruckPaymentMethod[];
  proofIssuanceTypes: TruckProofIssuanceType[];
  regionCodes: string[];
  categoryCodes: string[];
  menus: MockMenu[];
  document: MockBusinessDocument | null;
  createdAt: string;
};

const TRUCK_SEEDS: Array<{
  name: string;
  category: string;
  type: TruckTypeCode;
  menus: Array<[string, number]>;
}> = [
  { name: "달빛키친", category: "C01", type: "MEAL", menus: [["불고기 덮밥", 9000], ["제육 덮밥", 8500], ["김치볶음밥", 8000]] },
  { name: "오늘의한끼", category: "C01", type: "MEAL", menus: [["닭갈비 덮밥", 9500], ["비빔밥", 8000]] },
  { name: "카페 모퉁이", category: "C07", type: "COFFEE", menus: [["아메리카노", 3500], ["카페라떼", 4500], ["바닐라라떼", 5000], ["레몬에이드", 5000]] },
  { name: "행복분식", category: "C05", type: "STREET_FOOD", menus: [["떡볶이", 5000], ["순대", 5000], ["모둠튀김", 6000]] },
  { name: "소담푸드랩", category: "C02", type: "MEAL", menus: [["수제버거", 9500], ["감자튀김", 4000]] },
  { name: "바삭컴퍼니", category: "C05", type: "SNACK", menus: [["치킨텐더", 7000], ["회오리감자", 5000]] },
  { name: "로드테이블", category: "C06", type: "MEAL", menus: [["타코", 8000], ["부리또", 9500], ["나초", 6000]] },
  { name: "한입스테이션", category: "C03", type: "SNACK", menus: [["타코야끼", 6000], ["오코노미야끼", 9000]] },
  { name: "용용반점", category: "C04", type: "MEAL", menus: [["짜장면", 7000], ["탕수육", 12000], ["짬뽕", 8000]] },
  { name: "츄러스공장", category: "C07", type: "SNACK", menus: [["시나몬 츄러스", 4000], ["초코 츄러스", 4500]] },
  { name: "스테이크온휠", category: "C02", type: "MEAL", menus: [["큐브 스테이크", 13000], ["갈릭 라이스", 4000]] },
  { name: "닭꼬치명가", category: "C01", type: "STREET_FOOD", menus: [["소금 닭꼬치", 4000], ["양념 닭꼬치", 4500]] },
  { name: "커피는트럭", category: "C07", type: "COFFEE", menus: [["콜드브루", 4500], ["아인슈페너", 5500]] },
  { name: "스시롤링", category: "C03", type: "MEAL", menus: [["연어롤", 11000], ["캘리포니아롤", 9000]] },
  { name: "파스타로드", category: "C02", type: "MEAL", menus: [["토마토 파스타", 10000], ["크림 파스타", 10500]] },
  { name: "호떡한바퀴", category: "C05", type: "SNACK", menus: [["씨앗호떡", 2500], ["치즈호떡", 3000]] },
  { name: "쌀국수트럭", category: "C06", type: "MEAL", menus: [["소고기 쌀국수", 9500], ["분짜", 10000]] },
  { name: "만두요정", category: "C04", type: "SNACK", menus: [["군만두", 5000], ["샤오롱바오", 7000]] },
  { name: "와플하우스", category: "C07", type: "SNACK", menus: [["생크림 와플", 4500], ["아이스크림 와플", 5500]] },
  { name: "김밥천사트럭", category: "C05", type: "STREET_FOOD", menus: [["참치김밥", 4500], ["라볶이", 6000]] },
  { name: "케밥스테이션", category: "C06", type: "MEAL", menus: [["치킨 케밥", 8500], ["팔라펠", 8000]] },
  { name: "어묵한그릇", category: "C01", type: "STREET_FOOD", menus: [["어묵탕", 5000], ["꼬치어묵", 1500]] },
  { name: "레몬에이드랩", category: "C07", type: "COFFEE", menus: [["레몬에이드", 5000], ["자몽에이드", 5500]] },
  { name: "돈까스스토리", category: "C03", type: "MEAL", menus: [["등심 돈까스", 9500], ["치즈 돈까스", 10500]] },
];

const TRUCK_DESCRIPTIONS = [
  "신선한 재료로 매일 아침 직접 준비합니다. 행사 규모에 맞춰 메뉴 구성이 가능해요.",
  "10년 경력의 사장님이 운영하는 푸드트럭입니다. 단체 주문 환영합니다.",
  "SNS에서 화제가 된 바로 그 맛! 지역 축제와 기업 행사 경험이 많습니다.",
  "빠른 회전율로 긴 줄 없이 제공해 드립니다. 발전기 자체 보유.",
];

const COLORS: TruckColor[] = ["RED", "ORANGE", "YELLOW", "LIGHT_GREEN", "GREEN", "SKY_BLUE", "BLUE", "MINT", "NAVY", "PURPLE", "PINK", "BROWN", "BLACK", "WHITE"];
const BODY_TYPES: TruckBodyType[] = ["WING_BODY", "STANDARD", "OTHER"];
const PAYMENTS: TruckPaymentMethod[] = ["CASH", "TRANSFER", "CARD"];
const PROOFS: TruckProofIssuanceType[] = ["CASH_RECEIPT", "TAX_INVOICE"];
const REJECT_REASONS = [
  "등록번호 확인이 필요합니다.",
  "대표자명이 일치하지 않습니다.",
  "이미지가 선명하지 않습니다.",
  "서류 전체가 보이게 첨부해 주세요.",
];

function randomBusinessNumber() {
  return `${100 + Math.floor(random() * 800)}${pad(Math.floor(random() * 100), 2)}${pad(Math.floor(random() * 100000), 5)}`;
}

export function createBusinessDocument(params: {
  businessName: string;
  representativeName: string;
  businessNumber?: string;
  openingDate?: string;
  fileIds?: string[];
  status: ApprovalStatus;
  requestedAt: Date;
}): MockBusinessDocument {
  const businessNumber = params.businessNumber || randomBusinessNumber();
  const openingDate =
    params.openingDate ||
    toDateString(addDays(TODAY, -(200 + Math.floor(random() * 2000))));
  const processedAt =
    params.status === "PENDING"
      ? null
      : toDateTimeString(randomTime(addDays(params.requestedAt, 1)));

  const fileIds =
    params.fileIds && params.fileIds.length > 0
      ? params.fileIds
      : [
          registerFile(
            createBusinessRegistrationImage({
              businessName: params.businessName,
              representativeName: params.representativeName,
              businessNumber: `${businessNumber.slice(0, 3)}-${businessNumber.slice(3, 5)}-${businessNumber.slice(5)}`,
              openingDate,
            }),
          ),
        ];

  return {
    documentId: nextId("document"),
    businessNumber,
    businessName: params.businessName,
    representativeName: params.representativeName,
    openingDate,
    fileIds,
    status: params.status,
    rejectionReason: params.status === "REJECTED" ? pick(REJECT_REASONS) : null,
    requestedAt: toDateTimeString(randomTime(params.requestedAt)),
    processedAt,
  };
}

export const trucks: MockTruck[] = TRUCK_SEEDS.map((seed, index) => {
  const owner = members[index % members.length];
  const color = COLORS[index % COLORS.length];
  const id = `truck-${pad(index + 1, 3)}`;
  const createdAt = addDays(TODAY, -(index * 3 + 2));
  const status: ApprovalStatus =
    index % 5 === 0 ? "PENDING" : index % 7 === 3 ? "REJECTED" : index % 6 === 1 ? "PENDING" : "APPROVED";

  return {
    id,
    ownerMemberId: owner.memberId,
    name: seed.name,
    description: pick(TRUCK_DESCRIPTIONS),
    electricityUsage: random() > 0.3,
    gasUsage: random() > 0.5,
    selfGenerationAvailability: random() > 0.5,
    photoFileIds: [
      registerFile(createTruckImage(seed.name, color, index)),
      registerFile(createTruckImage(seed.name, color, index + 2)),
    ],
    truckColors: [color],
    bodyType: pick(BODY_TYPES),
    isCatering: random() > 0.6,
    types: [seed.type],
    paymentMethods: pickMany(PAYMENTS, 1, 3),
    proofIssuanceTypes: pickMany(PROOFS, 0, 2),
    regionCodes: pickMany(MOCK_REGIONS, 1, 3).map((region) => region.code),
    categoryCodes: [seed.category],
    menus: seed.menus.map(([name, price], menuIndex) => ({
      id: nextId("menu"),
      name,
      price,
      description: `${seed.name}의 인기 메뉴 ${name}`,
      fileIds: [registerFile(createMenuImage(name, index + menuIndex))],
    })),
    document: createBusinessDocument({
      businessName: seed.name,
      representativeName: realNameOf(owner),
      status,
      requestedAt: createdAt,
    }),
    createdAt: toDateTimeString(randomTime(createdAt)),
  };
});

export function findTruck(truckId: string) {
  return trucks.find((truck) => truck.id === truckId) ?? null;
}

export function toDocumentItem(truck: MockTruck): TruckDocumentItem | null {
  if (!truck.document) return null;
  const owner = findMember(truck.ownerMemberId);
  const document = truck.document;

  return {
    truckId: truck.id,
    documentType: "BUSINESS_REGISTRATION",
    documentId: document.documentId,
    nickname: owner?.nickname ?? null,
    phone: owner?.phone ?? null,
    phoneNumber: owner?.phone ?? null,
    businessRegistrationNumber: document.businessNumber,
    representativeName: document.representativeName,
    businessName: document.businessName,
    openingDate: document.openingDate,
    imageUrls: resolvePhotos(document.fileIds).map((photo) => photo.path),
    status: document.status,
    rejectionReason: document.rejectionReason,
    requestedAt: document.requestedAt,
    processedAt: document.processedAt,
  };
}

/* ------------------------------------------------------------------ */
/* 행사                                                                 */
/* ------------------------------------------------------------------ */

export type MockEvent = {
  id: string;
  name: string;
  type: EventType;
  expectedParticipants: string;
  photoFileIds: string[];
  regionCode: string;
  dates: Array<{ id: string; date: string; startTime: string | null; endTime: string | null }>;
  operatingTime: string | null;
  recruitmentUrl: string;
  recruitEndDateTime: string;
  recruitCount: number;
  applicantCount: number;
  selectedCount: number;
  isFullAttendanceRequired: boolean;
  isRecruitEndOnSelection: boolean;
  truckTypes: TruckType[];
  categoryCodes: string[];
  saleType: SaleType;
  priceRange: PriceRange | null;
  cateringDetail: string;
  description: string;
  guidelines: string;
  contact: string;
  electricitySupportAvailability: boolean | null;
  generatorRequirement: boolean;
  views: number;
  recruitmentUrlClickCount: number;
  isHidden: boolean;
  createdAt: string;
};

const EVENT_SEEDS: Array<{
  name: string;
  type: EventType;
  participants: string;
  regionCode: string;
}> = [
  { name: "성수 플리마켓 푸드존", type: "LOCAL", participants: "1,000명 이상", regionCode: "GU4" },
  { name: "판교 테크기업 사내 페스티벌", type: "CORPORATE", participants: "500~1,000명", regionCode: "SI312" },
  { name: "한강 여름밤 야시장", type: "LOCAL", participants: "3,000명 이상", regionCode: "GU19" },
  { name: "OO대학교 봄 축제", type: "SCHOOL", participants: "2,000명 이상", regionCode: "GU14" },
  { name: "OO아파트 단지 장터", type: "APARTMENT_MARKET", participants: "300~500명", regionCode: "GU23" },
  { name: "아이돌 생일카페 서포트", type: "CELEBRITY_SUPPORT", participants: "200~300명", regionCode: "GU14" },
  { name: "해운대 비치 푸드페스타", type: "LOCAL", participants: "5,000명 이상", regionCode: "GU34" },
  { name: "스타트업 데모데이 케이터링", type: "CORPORATE", participants: "100~200명", regionCode: "GU23" },
  { name: "가족 돌잔치 출장 케이터링", type: "PERSONAL", participants: "50~100명", regionCode: "SI302" },
  { name: "수원 화성 문화제 먹거리존", type: "LOCAL", participants: "3,000명 이상", regionCode: "SI313" },
  { name: "드라마 촬영장 밥차 서포트", type: "CELEBRITY_SUPPORT", participants: "100명 내외", regionCode: "GU51" },
  { name: "제주 감귤 마라톤 대회", type: "LOCAL", participants: "2,000명 이상", regionCode: "SI435" },
  { name: "고등학교 체육대회 간식차", type: "SCHOOL", participants: "500~800명", regionCode: "SI302" },
  { name: "송파 주민 한마당", type: "LOCAL", participants: "1,000명 이상", regionCode: "GU24" },
  { name: "대전 사이언스 페스티벌", type: "LOCAL", participants: "2,000명 이상", regionCode: "GU64" },
  { name: "기업 창립기념일 커피차", type: "CORPORATE", participants: "300명 내외", regionCode: "GU19" },
  { name: "강릉 커피축제 부스", type: "LOCAL", participants: "3,000명 이상", regionCode: "SI203" },
  { name: "전주 한옥마을 야행", type: "LOCAL", participants: "1,500명 이상", regionCode: "SI399" },
];

const TRUCK_TYPES: TruckType[] = ["SNACK", "MEAL", "STREET_FOOD", "COFFEE"];
const PRICE_RANGES: PriceRange[] = ["UNDER_7000", "UNDER_8000", "UNDER_9000", "UNDER_10000", "NO_MATTER"];

function buildEventDates(start: Date, count: number, withTime: boolean) {
  return Array.from({ length: count }, (_, index) => ({
    id: nextId("event-date"),
    date: toDateString(addDays(start, index)),
    startTime: withTime ? "11:00:00" : null,
    endTime: withTime ? "20:00:00" : null,
  }));
}

export const events: MockEvent[] = EVENT_SEEDS.map((seed, index) => {
  const region = findRegion(seed.regionCode);
  const start = addDays(TODAY, -20 + index * 6);
  const dayCount = 1 + (index % 4);
  const withTime = index % 3 !== 0;
  const saleType: SaleType = index % 4 === 3 ? "CATERING" : "NORMAL";
  const recruitCount = 3 + (index % 6);
  const applicantCount = Math.floor(random() * 20);
  const createdAt = addDays(start, -(14 + (index % 5)));

  return {
    id: `event-${pad(index + 1, 3)}`,
    name: seed.name,
    type: seed.type,
    expectedParticipants: seed.participants,
    photoFileIds: [
      registerFile(createEventImage(seed.name, `${region.name} · ${toDateString(start).replace(/-/g, ".")}`, index)),
    ],
    regionCode: region.code,
    dates: buildEventDates(start, dayCount, withTime),
    operatingTime: withTime ? null : "11:00 ~ 21:00 (우천 시 단축 운영)",
    recruitmentUrl: `https://foodpin.kr/events/${index + 1}/apply`,
    recruitEndDateTime: toDateTimeString(
      new Date(addDays(start, -3).setHours(23, 59, 0, 0)),
    ),
    recruitCount,
    applicantCount,
    selectedCount: Math.min(recruitCount, Math.floor(applicantCount / 2)),
    isFullAttendanceRequired: index % 2 === 0,
    isRecruitEndOnSelection: index % 3 === 0,
    truckTypes: pickMany(TRUCK_TYPES, 1, 3),
    categoryCodes: pickMany(Object.keys(CATEGORY_NAMES), 1, 3),
    saleType,
    priceRange: saleType === "NORMAL" ? pick(PRICE_RANGES) : null,
    cateringDetail: saleType === "CATERING" ? "1인 1식 기준, 도시락 형태 케이터링 희망" : "",
    description: `${seed.name}에 함께할 푸드트럭을 모집합니다. 방문객 대상 판매이며 자리 배치는 선착순입니다.`,
    guidelines: "행사 시작 1시간 전까지 입차 완료해 주세요.\n쓰레기는 각 부스에서 수거 부탁드립니다.",
    contact: `02-${pad(100 + index, 3)}-${pad(1000 + index * 37, 4)}`,
    electricitySupportAvailability: index % 3 === 0 ? null : index % 2 === 0,
    generatorRequirement: index % 2 === 1,
    views: 120 + Math.floor(random() * 2400),
    recruitmentUrlClickCount: Math.floor(random() * 380),
    isHidden: index % 7 === 5,
    createdAt: toDateTimeString(randomTime(createdAt)),
  };
});

export function findEvent(eventId: string) {
  return events.find((event) => event.id === eventId) ?? null;
}

export function toEventItem(event: MockEvent): EventItem {
  const sortedDates = [...event.dates].sort((a, b) => (a.date < b.date ? -1 : 1));
  const firstPhoto = resolvePhotos(event.photoFileIds)[0];
  const isClosed = new Date(event.recruitEndDateTime) < new Date();

  return {
    id: event.id,
    photo: firstPhoto?.path ?? null,
    name: event.name,
    recruitEndDateTime: event.recruitEndDateTime,
    startDate: sortedDates[0]?.date ?? "",
    endDate: sortedDates[sortedDates.length - 1]?.date ?? "",
    region: findRegion(event.regionCode).name,
    categories: event.categoryCodes.map((code) => CATEGORY_NAMES[code] ?? code),
    recruitInfo: {
      status: isClosed ? "CLOSED" : "RECRUITING",
      isRecruitEndOnSelection: event.isRecruitEndOnSelection,
      applicantCount: event.applicantCount,
      selectedCount: event.selectedCount,
      recruitCount: event.recruitCount,
    },
    views: event.views,
    recruitmentUrlClickCount: event.recruitmentUrlClickCount,
    isHidden: event.isHidden,
    createdAt: event.createdAt,
  };
}

/* ------------------------------------------------------------------ */
/* 네트워크 흉내                                                         */
/* ------------------------------------------------------------------ */

/** 로딩 상태가 보이도록 짧은 지연을 둡니다. */
export function delay<T>(value: T, ms = 250 + Math.floor(Math.random() * 250)) {
  return new Promise<T>((resolve) => {
    window.setTimeout(() => resolve(structuredClone(value)), ms);
  });
}

export function paginate<T>(list: T[], page = 0, size = 10) {
  const safeSize = size > 0 ? size : 10;
  const totalElements = list.length;
  const totalPages = Math.ceil(totalElements / safeSize);
  const content = list.slice(page * safeSize, page * safeSize + safeSize);

  return {
    content,
    totalElements,
    totalPages,
    page,
    size: safeSize,
    first: page <= 0,
    last: page >= totalPages - 1,
  };
}

export function nowString() {
  return toDateTimeString(new Date());
}

export function inDateRange(value: string | null | undefined, from?: string, to?: string) {
  if (!from && !to) return true;
  if (!value) return false;
  const date = value.slice(0, 10);
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}
