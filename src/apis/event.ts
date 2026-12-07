import {
  CATEGORY_NAMES,
  delay,
  events,
  findEvent,
  findRegion,
  inDateRange,
  matchesRegion,
  nextId,
  nowString,
  paginate,
  resolvePhotos,
  toEventItem,
  type MockEvent,
} from "../mocks/db";
import type {
  EventCreateRequestBody,
  EventDateRequestDto,
  EventDetailFormState,
  EventListResult,
  EventType,
} from "../types";

export type EventListParams = {
  search?: string;
  region?: string[];
  startDate?: string;
  endDate?: string;
  recruitEndDateFrom?: string;
  recruitEndDateTo?: string;
  page?: number;
  size?: number;
  sort?: string[];
};

export type UpdateEventHiddenPayload = {
  eventId: string;
  isHidden: boolean;
};

type EventCommandResponse = {
  id: string;
  createAt: string;
  data?: string | null;
};

export type UpdateEventInfoPayload = {
  name: string;
  type: EventType;
  expectedParticipants: string;
  fileIdList: string[];
  eventDateDtoList: EventDateRequestDto[];
  regionCode: string;
  operatingTime: string | null;
};

export type UpdateEventDetailPayload = Pick<
  EventDetailFormState,
  | "description"
  | "guidelines"
  | "contact"
  | "electricitySupportAvailability"
  | "generatorRequirement"
>;

export type UpdateEventRecruitPayload = EventCreateRequestBody["eventRecruitDto"];
export type UpdateEventTargetPayload = EventCreateRequestBody["eventTargetDto"];
export type UpdateEventRecruitmentUrlPayload = {
  recruitmentUrl: string;
};

export type EventDetailResponse = {
  id: string;
  createAt: string;
  data?: {
    id?: string;
    isEventManager?: boolean;
    isLike?: boolean;
    photos?: Array<{
      id?: string;
      path?: string;
    }>;
    recruitInfo?: {
      status?: string;
      isRecruitEndOnSelection?: boolean;
      applicantCount?: number;
      selectedCount?: number;
      recruitCount?: number;
    };
    name?: string;
    regions?: Array<{
      code?: string;
      name?: string;
    }>;
    regionList?: string;
    dates?: Array<{
      id?: string;
      date?: string;
      startTime?: string | null;
      endTime?: string | null;
    }>;
    operatingTime?: string | null;
    entryFee?: number;
    electricitySupportAvailability?: boolean | null;
    generatorRequirement?: boolean;
    categories?: Array<{
      code?: string;
      name?: string;
    }>;
    documents?: string[];
    type?: string;
    truckTypes?: string[];
    expectedParticipants?: string;
    saleType?: string;
    priceRange?: string;
    cateringDetail?: string;
    contact?: string;
    description?: string;
    guidelines?: string;
    recruitmentUrl?: string;
    isFullAttendanceRequired?: boolean;
    documentSubmissionTarget?: string;
    submissionEmail?: string;
    isRecruitEndOnSelection?: boolean;
    recruitEndDateTime?: string;
  } | null;
};

type EventDetailData = NonNullable<EventDetailResponse["data"]>;

/* ------------------------------------------------------------------ */
/* 변환                                                                 */
/* ------------------------------------------------------------------ */

function toDateDtos(list: EventDateRequestDto[]): MockEvent["dates"] {
  return list.map((entry) => ({
    id: nextId("event-date"),
    date: entry.date,
    startTime: entry.startTime ?? null,
    endTime: entry.endTime ?? null,
  }));
}

function toEventDetail(event: MockEvent): EventDetailData {
  const region = findRegion(event.regionCode);
  const item = toEventItem(event);

  return {
    id: event.id,
    isEventManager: false,
    isLike: false,
    photos: resolvePhotos(event.photoFileIds),
    recruitInfo: item.recruitInfo,
    name: event.name,
    regions: [{ code: region.code, name: region.name }],
    regionList: region.name,
    dates: event.dates,
    operatingTime: event.operatingTime,
    entryFee: 0,
    electricitySupportAvailability: event.electricitySupportAvailability,
    generatorRequirement: event.generatorRequirement,
    categories: event.categoryCodes.map((code) => ({
      code,
      name: CATEGORY_NAMES[code] ?? code,
    })),
    documents: [],
    type: event.type,
    truckTypes: event.truckTypes,
    expectedParticipants: event.expectedParticipants,
    saleType: event.saleType,
    priceRange: event.priceRange ?? undefined,
    cateringDetail: event.cateringDetail,
    contact: event.contact,
    description: event.description,
    guidelines: event.guidelines,
    recruitmentUrl: event.recruitmentUrl,
    isFullAttendanceRequired: event.isFullAttendanceRequired,
    isRecruitEndOnSelection: event.isRecruitEndOnSelection,
    recruitEndDateTime: event.recruitEndDateTime,
  };
}

function requireEvent(eventId: string) {
  const event = findEvent(eventId);
  if (!event) {
    throw new Error("존재하지 않는 행사입니다.");
  }
  return event;
}

function commandResponse(id: string): EventCommandResponse {
  return { id: nextId("response"), createAt: nowString(), data: id };
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

export const getEvents = async (
  params: EventListParams = {},
): Promise<EventListResult> => {
  const keyword = params.search?.trim().toLowerCase() ?? "";

  const filtered = events
    .filter((event) => {
      const item = toEventItem(event);

      if (keyword && !event.name.toLowerCase().includes(keyword)) return false;
      if (
        params.region?.length &&
        !params.region.some((code) => matchesRegion([event.regionCode], code))
      ) {
        return false;
      }
      // 행사 기간이 조회 기간과 겹치면 포함
      if (params.startDate && item.endDate < params.startDate) return false;
      if (params.endDate && item.startDate > params.endDate) return false;
      if (
        !inDateRange(
          event.recruitEndDateTime,
          params.recruitEndDateFrom,
          params.recruitEndDateTo,
        )
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const { content, totalElements, totalPages, page, size } = paginate(
    filtered,
    params.page ?? 0,
    params.size ?? 10,
  );

  return delay({
    createAt: nowString(),
    content: content.map(toEventItem),
    totalElements,
    totalPages,
    page,
    size,
  });
};

export const updateEventHidden = async ({
  eventId,
  isHidden,
}: UpdateEventHiddenPayload) => {
  requireEvent(eventId).isHidden = isHidden;
  return delay({ status: 200 }, 200);
};

export const createEvent = async (payload: EventCreateRequestBody) => {
  const { eventInfoDto, eventRecruitDto, eventTargetDto, eventDetailDto } = payload;

  const event: MockEvent = {
    id: nextId("event"),
    name: eventInfoDto.name,
    type: eventInfoDto.type,
    expectedParticipants: eventInfoDto.expectedParticipants,
    photoFileIds: eventInfoDto.fileIdList,
    regionCode: eventInfoDto.regionCode,
    dates: toDateDtos(eventInfoDto.eventDateDtoList),
    operatingTime: eventInfoDto.operatingTime ?? null,
    recruitmentUrl: eventInfoDto.recruitmentUrl,
    recruitEndDateTime: eventRecruitDto.recruitEndDateTime,
    recruitCount: eventRecruitDto.recruitCount,
    applicantCount: 0,
    selectedCount: 0,
    isFullAttendanceRequired: eventRecruitDto.isFullAttendanceRequired,
    isRecruitEndOnSelection: eventRecruitDto.isRecruitEndOnSelection,
    truckTypes: eventTargetDto.truckTypes,
    categoryCodes: eventTargetDto.eventCategoryCodeList,
    saleType: eventTargetDto.saleType,
    priceRange: eventTargetDto.priceRange ?? null,
    cateringDetail: eventTargetDto.cateringDetail ?? "",
    description: eventDetailDto.description,
    guidelines: eventDetailDto.guidelines,
    contact: eventDetailDto.contact,
    electricitySupportAvailability: eventDetailDto.electricitySupportAvailability,
    generatorRequirement: eventDetailDto.generatorRequirement,
    views: 0,
    recruitmentUrlClickCount: 0,
    isHidden: false,
    createdAt: nowString(),
  };

  events.unshift(event);
  return delay(commandResponse(event.id));
};

export const getEventDetail = async (eventId: string) => {
  const event = findEvent(eventId);
  return delay(event ? toEventDetail(event) : null);
};

export const deleteEvent = async (eventId: string) => {
  const index = events.findIndex((event) => event.id === eventId);
  if (index < 0) {
    throw new Error("존재하지 않는 행사입니다.");
  }
  events.splice(index, 1);
  return delay(commandResponse(eventId));
};

export const updateEventInfo = async (
  eventId: string,
  payload: UpdateEventInfoPayload,
) => {
  Object.assign(requireEvent(eventId), {
    name: payload.name,
    type: payload.type,
    expectedParticipants: payload.expectedParticipants,
    photoFileIds: payload.fileIdList,
    regionCode: payload.regionCode,
    dates: toDateDtos(payload.eventDateDtoList),
    operatingTime: payload.operatingTime,
  } satisfies Partial<MockEvent>);
  return delay(commandResponse(eventId));
};

export const updateEventDetail = async (
  eventId: string,
  payload: UpdateEventDetailPayload,
) => {
  Object.assign(requireEvent(eventId), payload);
  return delay(commandResponse(eventId));
};

export const updateEventRecruit = async (
  eventId: string,
  payload: UpdateEventRecruitPayload,
) => {
  Object.assign(requireEvent(eventId), payload);
  return delay(commandResponse(eventId));
};

export const updateEventTarget = async (
  eventId: string,
  payload: UpdateEventTargetPayload,
) => {
  Object.assign(requireEvent(eventId), {
    truckTypes: payload.truckTypes,
    categoryCodes: payload.eventCategoryCodeList,
    saleType: payload.saleType,
    priceRange: payload.priceRange ?? null,
    cateringDetail: payload.cateringDetail ?? "",
  } satisfies Partial<MockEvent>);
  return delay(commandResponse(eventId));
};

export const updateEventRecruitmentUrl = async (
  eventId: string,
  payload: UpdateEventRecruitmentUrlPayload,
) => {
  requireEvent(eventId).recruitmentUrl = payload.recruitmentUrl;
  return delay(commandResponse(eventId));
};
