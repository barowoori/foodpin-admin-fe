/**
 * 목 데이터용 이미지 — 외부 네트워크 없이 동작하도록 SVG 를 코드로 생성해 data URI 로 사용합니다.
 */
import type { TruckColor } from "../types";

const FONT = `font-family="Pretendard Variable, Pretendard, Noto Sans KR, sans-serif"`;

function toDataUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const TRUCK_COLOR_HEX: Record<TruckColor, string> = {
  RED: "#e5484d",
  ORANGE: "#f76b15",
  YELLOW: "#f5c518",
  LIGHT_GREEN: "#a0bf23",
  GREEN: "#30a46c",
  SKY_BLUE: "#5eb1ef",
  BLUE: "#3e63dd",
  MINT: "#4cc9b0",
  NAVY: "#1f2d5c",
  PURPLE: "#8e4ec6",
  PINK: "#e93d82",
  BROWN: "#8d5b3a",
  BLACK: "#2b2b2b",
  WHITE: "#f4f4f4",
};

const SKY_TONES = ["#fffff3", "#f3f7e2", "#eef6ff", "#fff4ea", "#f7f0ff"];

/** 푸드트럭 일러스트 (4:3) */
export function createTruckImage(
  name: string,
  color: TruckColor,
  variant = 0,
): string {
  const body = TRUCK_COLOR_HEX[color];
  const sky = SKY_TONES[variant % SKY_TONES.length];
  const stripe = color === "WHITE" ? "#a0bf23" : "#ffffff";
  const label = escapeXml(name.length > 9 ? `${name.slice(0, 9)}…` : name);
  const textColor = color === "WHITE" || color === "YELLOW" ? "#202020" : "#ffffff";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <rect width="400" height="300" fill="${sky}"/>
  <circle cx="335" cy="62" r="26" fill="#fee500" opacity="0.55"/>
  <rect y="232" width="400" height="68" fill="#e9ecef"/>
  <rect y="238" width="400" height="4" fill="#d2d5da"/>
  <g>
    <rect x="48" y="92" width="232" height="124" rx="14" fill="${body}"/>
    <rect x="272" y="128" width="86" height="88" rx="12" fill="${body}"/>
    <path d="M290 136h48l14 34h-62z" fill="#cfe8ff" stroke="#202020" stroke-opacity="0.15"/>
    <rect x="72" y="112" width="176" height="62" rx="6" fill="#202020" opacity="0.85"/>
    <g fill="${stripe}">
      ${[0, 1, 2, 3, 4, 5, 6, 7]
        .map(
          (i) =>
            `<path d="M${72 + i * 22} 104h22v14a11 11 0 0 1-22 0z" opacity="${i % 2 === 0 ? 1 : 0.35}"/>`,
        )
        .join("")}
    </g>
    <rect x="66" y="174" width="188" height="8" rx="4" fill="#ffffff" opacity="0.8"/>
    <text x="160" y="205" text-anchor="middle" ${FONT} font-size="18" font-weight="800" fill="${textColor}">${label}</text>
    <circle cx="110" cy="222" r="24" fill="#202020"/>
    <circle cx="110" cy="222" r="11" fill="#a0bf23"/>
    <circle cx="300" cy="222" r="24" fill="#202020"/>
    <circle cx="300" cy="222" r="11" fill="#a0bf23"/>
  </g>
</svg>`;

  return toDataUri(svg);
}

const DISH_PALETTES = [
  ["#f76b15", "#ffd166", "#a0bf23"],
  ["#e5484d", "#ffe5d9", "#30a46c"],
  ["#8d5b3a", "#f5deb3", "#e5484d"],
  ["#f5c518", "#ffffff", "#f76b15"],
  ["#30a46c", "#d8f3dc", "#e93d82"],
];

/** 메뉴 사진 (정사각형) */
export function createMenuImage(name: string, variant = 0): string {
  const [main, sub, garnish] = DISH_PALETTES[variant % DISH_PALETTES.length];
  const label = escapeXml(name.length > 8 ? `${name.slice(0, 8)}…` : name);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
  <rect width="300" height="300" fill="#fffff3"/>
  <circle cx="150" cy="132" r="96" fill="#ffffff" stroke="#e3e5e9" stroke-width="4"/>
  <circle cx="150" cy="132" r="72" fill="${sub}"/>
  <ellipse cx="138" cy="126" rx="44" ry="30" fill="${main}"/>
  <ellipse cx="170" cy="146" rx="30" ry="20" fill="${main}" opacity="0.8"/>
  <circle cx="118" cy="152" r="9" fill="${garnish}"/>
  <circle cx="182" cy="110" r="7" fill="${garnish}"/>
  <circle cx="160" cy="166" r="6" fill="${garnish}"/>
  <text x="150" y="265" text-anchor="middle" ${FONT} font-size="22" font-weight="700" fill="#202020">${label}</text>
</svg>`;

  return toDataUri(svg);
}

/** 사업자등록증 예시 이미지 (A4 비율) — 실제 서류처럼 보이지 않도록 '예시' 워터마크 포함 */
export function createBusinessRegistrationImage(params: {
  businessName: string;
  representativeName: string;
  businessNumber: string;
  openingDate: string;
}): string {
  const rows = [
    ["상호", params.businessName],
    ["대표자", params.representativeName],
    ["등록번호", params.businessNumber],
    ["개업연월일", params.openingDate],
    ["업태", "음식점업"],
    ["종목", "푸드트럭 영업"],
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 594">
  <rect width="420" height="594" fill="#ffffff"/>
  <rect x="18" y="18" width="384" height="558" fill="none" stroke="#202020" stroke-width="2"/>
  <rect x="26" y="26" width="368" height="542" fill="none" stroke="#202020" stroke-width="0.8"/>
  <text x="210" y="92" text-anchor="middle" ${FONT} font-size="30" font-weight="800" letter-spacing="8" fill="#202020">사업자등록증</text>
  <text x="210" y="122" text-anchor="middle" ${FONT} font-size="13" fill="#6c6c6c">( 개인사업자 · 목업 데이터 )</text>
  ${rows
    .map(
      ([label, value], index) => `
  <text x="56" y="${190 + index * 46}" ${FONT} font-size="15" font-weight="700" fill="#3c3c3c">${escapeXml(label)}</text>
  <text x="160" y="${190 + index * 46}" ${FONT} font-size="15" fill="#202020">: ${escapeXml(value)}</text>
  <line x1="56" x2="364" y1="${202 + index * 46}" y2="${202 + index * 46}" stroke="#e3e5e9"/>`,
    )
    .join("")}
  <text x="210" y="500" text-anchor="middle" ${FONT} font-size="14" fill="#98999c">FOODPIN 관리자 화면 테스트용 예시 서류</text>
  <text x="210" y="330" text-anchor="middle" ${FONT} font-size="86" font-weight="900" fill="#a0bf23" opacity="0.14" transform="rotate(-28 210 330)">SAMPLE</text>
</svg>`;

  return toDataUri(svg);
}

const EVENT_GRADIENTS = [
  ["#a0bf23", "#5f7410"],
  ["#f76b15", "#e5484d"],
  ["#3e63dd", "#5eb1ef"],
  ["#8e4ec6", "#e93d82"],
  ["#30a46c", "#4cc9b0"],
  ["#2b2b2b", "#6c6c6c"],
];

/** 행사 포스터 (4:3) */
export function createEventImage(
  name: string,
  subText: string,
  variant = 0,
): string {
  const [from, to] = EVENT_GRADIENTS[variant % EVENT_GRADIENTS.length];
  const title = escapeXml(name.length > 14 ? `${name.slice(0, 14)}…` : name);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#g)"/>
  <circle cx="340" cy="60" r="90" fill="#ffffff" opacity="0.08"/>
  <circle cx="40" cy="270" r="70" fill="#ffffff" opacity="0.08"/>
  ${[0, 1, 2, 3, 4, 5, 6]
    .map(
      (i) =>
        `<path d="M${i * 60} 0h60v22a30 30 0 0 1-60 0z" fill="${i % 2 === 0 ? "#ffffff" : "#fee500"}" opacity="0.9"/>`,
    )
    .join("")}
  <text x="32" y="168" ${FONT} font-size="30" font-weight="800" fill="#ffffff">${title}</text>
  <text x="32" y="204" ${FONT} font-size="16" font-weight="500" fill="#ffffff" opacity="0.85">${escapeXml(subText)}</text>
  <rect x="32" y="232" width="118" height="30" rx="15" fill="#ffffff"/>
  <text x="91" y="252" text-anchor="middle" ${FONT} font-size="13" font-weight="700" fill="#202020">FOODPIN 행사</text>
</svg>`;

  return toDataUri(svg);
}
