export interface EventRow {
  id: string;
  name: string;
  photo: string | null;
  regionDo: string;
  regionSi: string;
  eventStart: string;
  eventEnd: string;
  eventDateCountText: string;
  eventPeriodRangeText: string;
  recruitmentDeadline: string;
  clickCount: number;
  createdAt: string;
  isHidden: boolean;
}

export interface EventTableRow extends EventRow {
  no: number;
  operatingTime: string | null;
  dates: EventDetailDate[];
  isCalendarLoading: boolean;
}

export interface EventRecruitInfo {
  status: "RECRUITING" | "CLOSED";
  isRecruitEndOnSelection: boolean;
  applicantCount: number;
  selectedCount: number;
  recruitCount: number;
}

export interface EventItem {
  id: string;
  photo: string | null;
  name: string;
  recruitEndDateTime: string;
  startDate: string;
  endDate: string;
  region: string;
  categories: string[];
  recruitInfo: EventRecruitInfo;
  views: number;
  recruitmentUrlClickCount: number;
  isHidden: boolean;
  createdAt?: string | null;
}

export interface EventListResult {
  createAt: string;
  content: EventItem[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface EventFilterState {
  search: string;
  regionDo: string;
  regionSi: string;
  startDate: string;
  endDate: string;
  recruitEndDateFrom: string;
  recruitEndDateTo: string;
  page: number;
  size: number;
}

export type EventFilterPatch = Partial<EventFilterState>;

export type EventType =
  | "CORPORATE"
  | "PERSONAL"
  | "SCHOOL"
  | "LOCAL"
  | "APARTMENT_MARKET"
  | "CELEBRITY_SUPPORT";

export type EventDateDto = Record<string, unknown>;

export interface BaseInfoState {
  name: string;
  type: EventType;
  expectedParticipants: string;
  fileIdList?: string[];
  regionCode: string;
  eventDateDtoList: EventDateDto[];
  recruitmentUrl: string;
}

export type EventDateMode = "DATE" | "PERIOD";
export type EventOperatingTimeMode = "SCHEDULE" | "TEXT";

export interface EventDateTime {
  startTime: string;
  endTime: string;
}

export interface EventDetailDate {
  id?: string;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
}

export interface BaseInfoFormState {
  name: string;
  type: EventType | "";
  expectedParticipants: string;
  fileIdList: string[];
  photoFiles: File[];
  photoPaths: string[];
  regionDo: string;
  regionSi: string;
  recruitmentUrl: string;
  eventDateMode: EventDateMode;
  selectedDates: string[];
  periodStartDate: string;
  periodEndDate: string;
  operatingTimeInputMode: EventOperatingTimeMode;
  operatingTime: string;
  applyTimeToAll: boolean;
  periodTimeByDate: Record<string, EventDateTime>;
}

export interface EventRecruitFormState {
  recruitEndDateTime: string;
  recruitCount: number;
  isFullAttendanceRequired: boolean;
  isRecruitEndOnSelection: boolean;
}

export type TruckType = "SNACK" | "MEAL" | "STREET_FOOD" | "COFFEE";

export type SaleType = "NORMAL" | "CATERING";

export type PriceRange =
  | "UNDER_7000"
  | "UNDER_8000"
  | "UNDER_9000"
  | "UNDER_10000"
  | "NO_MATTER";

export interface EventTargetFormState {
  truckTypes: TruckType[];
  eventCategoryCodeList: string[];
  saleType: SaleType;
  priceRange: PriceRange | "";
  cateringDetail: string;
}

export interface EventDetailFormState {
  description: string;
  guidelines: string;
  contact: string;
  electricitySupportAvailability: boolean | null;
  generatorRequirement: boolean;
}

export interface EventDateRequestDto {
  date: string;
  startTime?: string | null;
  endTime?: string | null;
}

export interface EventCreateRequestBody {
  eventInfoDto: {
    name: string;
    type: EventType;
    expectedParticipants: string;
    fileIdList: string[];
    regionCode: string;
    eventDateDtoList: EventDateRequestDto[];
    operatingTime?: string | null;
    recruitmentUrl: string;
  };
  eventRecruitDto: {
    recruitEndDateTime: string;
    recruitCount: number;
    isFullAttendanceRequired: boolean;
    isRecruitEndOnSelection: boolean;
  };
  eventTargetDto: {
    truckTypes: TruckType[];
    eventCategoryCodeList: string[];
    saleType: SaleType;
    priceRange?: PriceRange;
    cateringDetail?: string;
  };
  eventDetailDto: {
    description: string;
    guidelines: string;
    contact: string;
    electricitySupportAvailability: boolean | null;
    generatorRequirement: boolean;
  };
}
