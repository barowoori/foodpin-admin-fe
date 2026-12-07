import {
  CATEGORY_NAMES,
  createBusinessDocument,
  delay,
  findRegion,
  findTruck,
  inDateRange,
  matchesRegion,
  nextId,
  nowString,
  paginate,
  realNameOf,
  findMember,
  resolvePhotos,
  toDocumentItem,
  trucks,
  type MockTruck,
} from "../mocks/db";
import type {
  ApprovalStatus,
  TruckBodyType,
  TruckCreateRequestBody,
  TruckDetailData,
  TruckDocumentItem,
  TruckDocumentRejectPayload,
  TruckDocumentTarget,
  TruckListItem,
  TruckListResult,
  TruckTypeCode,
  TruckUpdateRequestBody,
} from "../types";

type TruckCommandResponse = {
  id: string;
  createAt: string;
  data?: string | null;
};

type TruckDocumentListParams = {
  nickname?: string;
  phone?: string;
  status?: "" | "PENDING" | "APPROVED" | "REJECTED";
  requestedStartAt?: string;
  requestedEndAt?: string;
  processedStartAt?: string;
  processedEndAt?: string;
  page?: number;
  size?: number;
};

export type TruckBackofficeListParams = {
  region?: string[];
  category?: string[];
  search?: string;
  types?: TruckTypeCode[];
  minAvgMenuPrice?: number;
  maxAvgMenuPrice?: number;
  colors?: string[];
  bodyTypes?: TruckBodyType[];
  paymentMethods?: string[];
  proofIssuanceTypes?: string[];
  isCatering?: boolean;
  isDeleted?: boolean;
  page?: number;
  size?: number;
  sort?: string[];
};

export type TruckDocumentListResult = {
  content: TruckDocumentItem[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
  first: boolean;
  last: boolean;
};

/* ------------------------------------------------------------------ */
/* 변환                                                                 */
/* ------------------------------------------------------------------ */

function getAvgMenuPrice(truck: MockTruck) {
  if (truck.menus.length === 0) return null;
  const total = truck.menus.reduce((sum, menu) => sum + menu.price, 0);
  return Math.round(total / truck.menus.length);
}

function toTruckListItem(truck: MockTruck): TruckListItem {
  const regionNames = truck.regionCodes.map((code) => findRegion(code).name);

  return {
    id: truck.id,
    name: truck.name,
    documents: truck.document ? ["BUSINESS_REGISTRATION"] : [],
    businessRegistrationApproved: truck.document?.status === "APPROVED",
    regions: regionNames,
    regionList: regionNames.join(", "),
    menuNames: truck.menus.map((menu) => menu.name),
    photo: resolvePhotos(truck.photoFileIds)[0]?.path ?? null,
    avgMenuPrice: getAvgMenuPrice(truck),
    menuPhotos: truck.menus.flatMap((menu) =>
      resolvePhotos(menu.fileIds).map((photo) => photo.path),
    ),
  };
}

function toTruckDetail(truck: MockTruck): TruckDetailData {
  const regions = truck.regionCodes.map((code) => findRegion(code));

  return {
    isTruckManager: false,
    isAvailableUpdate: true,
    isAvailableDelete: true,
    truck: {
      id: truck.id,
      name: truck.name,
      description: truck.description,
      electricityUsage: truck.electricityUsage,
      gasUsage: truck.gasUsage,
      selfGenerationAvailability: truck.selfGenerationAvailability,
      photos: resolvePhotos(truck.photoFileIds),
      truckColors: truck.truckColors,
      bodyType: truck.bodyType,
      isCatering: truck.isCatering,
      types: truck.types,
      paymentMethods: truck.paymentMethods,
      proofIssuanceTypes: truck.proofIssuanceTypes,
    },
    documents: truck.document ? ["BUSINESS_REGISTRATION"] : [],
    documentInfos: truck.document
      ? [
          {
            type: "BUSINESS_REGISTRATION",
            date: truck.document.processedAt ?? truck.document.requestedAt,
            status: truck.document.status,
            rejectionReason: truck.document.rejectionReason,
          },
        ]
      : [],
    businessRegistrationApproved: truck.document?.status === "APPROVED",
    regions: regions.map(({ code, name }) => ({ code, name })),
    categories: truck.categoryCodes.map((code) => ({
      code,
      name: CATEGORY_NAMES[code] ?? code,
    })),
    menus: truck.menus.map((menu) => ({
      id: menu.id,
      name: menu.name,
      price: menu.price,
      description: menu.description,
      photos: resolvePhotos(menu.fileIds),
    })),
    isLike: false,
    regionList: regions.map((region) => region.name).join(", "),
  };
}

function commandResponse(id: string): TruckCommandResponse {
  return { id: nextId("response"), createAt: nowString(), data: id };
}

/* ------------------------------------------------------------------ */
/* 푸드트럭 관리                                                          */
/* ------------------------------------------------------------------ */

export const getTruckBackofficeList = async (
  params: TruckBackofficeListParams = {},
): Promise<TruckListResult> => {
  const keyword = params.search?.trim().toLowerCase() ?? "";

  const filtered = trucks
    .filter((truck) => {
      if (keyword) {
        const haystack = [truck.name, ...truck.menus.map((menu) => menu.name)]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      if (
        params.region?.length &&
        !params.region.some((code) => matchesRegion(truck.regionCodes, code))
      ) {
        return false;
      }
      if (
        params.category?.length &&
        !params.category.some((code) => truck.categoryCodes.includes(code))
      ) {
        return false;
      }
      if (
        params.types?.length &&
        !params.types.some((type) => truck.types.includes(type))
      ) {
        return false;
      }
      if (params.bodyTypes?.length && !params.bodyTypes.includes(truck.bodyType)) {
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
    content: content.map(toTruckListItem),
    totalElements,
    totalPages,
    page,
    size,
  });
};

export const getTruckDetail = async (truckId: string) => {
  const truck = findTruck(truckId);
  return delay(truck ? toTruckDetail(truck) : null);
};

export const createTruck = async (payload: TruckCreateRequestBody) => {
  const dto = payload.createTruckDto;
  const info = dto.truckInfoDto;
  const owner = findMember(payload.ownerMemberId);
  const registration = dto.truckDocumentDtoSet.find(
    (document) => document.type === "BUSINESS_REGISTRATION",
  );

  const truck: MockTruck = {
    id: nextId("truck"),
    ownerMemberId: payload.ownerMemberId,
    name: info.name,
    description: info.description,
    electricityUsage: info.electricityUsage,
    gasUsage: info.gasUsage,
    selfGenerationAvailability: info.selfGenerationAvailability,
    photoFileIds: info.fileIdList,
    truckColors: info.truckColors,
    bodyType: info.bodyType,
    isCatering: info.isCatering,
    types: info.types,
    paymentMethods: info.paymentMethods,
    proofIssuanceTypes: info.proofIssuanceTypes,
    regionCodes: dto.truckRegionCodeSet,
    categoryCodes: dto.truckCategoryCodeSet,
    menus: dto.truckMenuDtoList.map((menu) => ({
      id: nextId("menu"),
      name: menu.name,
      price: menu.price,
      description: menu.description,
      fileIds: menu.fileIdList,
    })),
    document: registration
      ? createBusinessDocument({
          businessName:
            registration.createBusinessRegistrationDto?.businessName || info.name,
          representativeName:
            registration.createBusinessRegistrationDto?.representativeName ||
            (owner ? realNameOf(owner) : "-"),
          businessNumber: registration.createBusinessRegistrationDto?.businessNumber,
          openingDate: registration.createBusinessRegistrationDto?.openingDate,
          fileIds: registration.fileIdList,
          status: "PENDING",
          requestedAt: new Date(),
        })
      : null,
    createdAt: nowString(),
  };

  trucks.unshift(truck);
  return delay(commandResponse(truck.id));
};

export const updateTruck = async (
  truckId: string,
  payload: TruckUpdateRequestBody,
) => {
  const truck = findTruck(truckId);
  if (!truck) {
    throw new Error("존재하지 않는 푸드트럭입니다.");
  }

  const { truckInfoDto, truckOperationDto, truckMenuDto, truckPaymentDto } = payload;

  Object.assign(truck, {
    name: truckInfoDto.name,
    description: truckInfoDto.description,
    photoFileIds: truckInfoDto.fileIdList,
    truckColors: truckInfoDto.truckColors,
    bodyType: truckInfoDto.bodyType,
    electricityUsage: truckOperationDto.electricityUsage,
    gasUsage: truckOperationDto.gasUsage,
    selfGenerationAvailability: truckOperationDto.selfGenerationAvailability,
    regionCodes: truckOperationDto.truckRegionCodeSet,
    isCatering: truckOperationDto.isCatering,
    categoryCodes: truckMenuDto.truckCategoryCodeSet,
    types: truckMenuDto.types,
    menus: truckMenuDto.truckMenuDtoList.map((menu) => ({
      id: nextId("menu"),
      name: menu.name,
      price: menu.price,
      description: menu.description,
      fileIds: menu.fileIdList,
    })),
    paymentMethods: truckPaymentDto.paymentMethods,
    proofIssuanceTypes: truckPaymentDto.proofIssuanceTypes,
  } satisfies Partial<MockTruck>);

  // 사업자등록증을 새로 첨부하면 승인대기로 다시 요청됩니다.
  const registration = payload.truckDocumentDtoList.find(
    (document) =>
      document.type === "BUSINESS_REGISTRATION" &&
      (document.fileIdList.length > 0 || document.createBusinessRegistrationDto),
  );
  if (registration) {
    const current = truck.document;
    truck.document = createBusinessDocument({
      businessName:
        registration.createBusinessRegistrationDto?.businessName ||
        current?.businessName ||
        truck.name,
      representativeName:
        registration.createBusinessRegistrationDto?.representativeName ||
        current?.representativeName ||
        "-",
      businessNumber:
        registration.createBusinessRegistrationDto?.businessNumber ||
        current?.businessNumber,
      openingDate:
        registration.createBusinessRegistrationDto?.openingDate ||
        current?.openingDate,
      fileIds:
        registration.fileIdList.length > 0
          ? registration.fileIdList
          : current?.fileIds,
      status: "PENDING",
      requestedAt: new Date(),
    });
  }

  return delay(commandResponse(truck.id));
};

/* ------------------------------------------------------------------ */
/* 사업자등록증 승인                                                      */
/* ------------------------------------------------------------------ */

export const getList = async (
  params: TruckDocumentListParams = {},
): Promise<TruckDocumentListResult> => {
  const nickname = params.nickname?.trim().toLowerCase() ?? "";
  const phone = params.phone?.replace(/\D/g, "") ?? "";

  const filtered = trucks
    .map(toDocumentItem)
    .filter((item): item is TruckDocumentItem => Boolean(item))
    .filter((item) => {
      if (nickname && !(item.nickname ?? "").toLowerCase().includes(nickname)) {
        return false;
      }
      if (phone && !(item.phone ?? "").includes(phone)) return false;
      if (params.status && item.status !== params.status) return false;
      if (!inDateRange(item.requestedAt, params.requestedStartAt, params.requestedEndAt)) {
        return false;
      }
      if (!inDateRange(item.processedAt, params.processedStartAt, params.processedEndAt)) {
        return false;
      }
      return true;
    })
    .sort((a, b) => (a.requestedAt < b.requestedAt ? 1 : -1));

  return delay(paginate(filtered, params.page ?? 0, params.size ?? 10));
};

export type { TruckDocumentItem };

function updateDocumentStatus(
  truckId: string,
  status: ApprovalStatus,
  rejectionReason: string | null,
) {
  const truck = findTruck(truckId);
  if (!truck?.document) {
    throw new Error("서류를 찾을 수 없습니다.");
  }

  truck.document.status = status;
  truck.document.rejectionReason = rejectionReason;
  truck.document.processedAt = nowString();
}

export const approveTruckDocument = async ({ truckId }: TruckDocumentTarget) => {
  updateDocumentStatus(truckId, "APPROVED", null);
  return delay({ status: 200 });
};

export const rejectTruckDocument = async ({
  truckId,
  rejectionReason,
}: TruckDocumentRejectPayload) => {
  updateDocumentStatus(truckId, "REJECTED", rejectionReason);
  return delay({ status: 200 });
};
