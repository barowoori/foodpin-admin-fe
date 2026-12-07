import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { approveTruckDocument, rejectTruckDocument } from "../../../apis";
import type { ApprovalStatus, ApprovalTableRow } from "../../../types";
import type {
  TruckDocumentRejectPayload,
  TruckDocumentTarget,
} from "../../../types";
import { Modal } from "../../../shared";
import { formatDateTime } from "../../../utils";
import { Button, StatusBadge, type StatusTone } from "../../../components";

const STATUS_TONE: Record<ApprovalStatus, StatusTone> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
};

function formatBusinessRegistrationNumber(value: string) {
  const digits = value.replace(/\D/g, "");

  if (digits.length >= 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  }

  if (digits.length > 6) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  if (digits.length > 3) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  }

  return value;
}

function ActionButton({
  label,
  onClick,
  variant,
}: {
  label: string;
  onClick?: () => void;
  variant: "primary" | "danger";
}) {
  return (
    <Button
      onClick={onClick}
      variant={variant}
      size="sm"
      className="w-full min-w-0 px-1"
    >
      {label}
    </Button>
  );
}

function TableRow({ item }: { item: ApprovalTableRow }) {
  const queryClient = useQueryClient();
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const isRejectedStatus = item.status === "REJECTED";
  const trimmedRejectionReason = rejectionReason.trim();
  const isRejectSubmitDisabled = trimmedRejectionReason.length === 0;

  const handleApprove = async ({
    truckId,
    documentType,
  }: TruckDocumentTarget) => {
    try {
      await approveTruckDocument({ truckId, documentType });
      await queryClient.invalidateQueries({
        queryKey: ["truck-document-list"],
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handleReject = async ({
    truckId,
    documentType,
    rejectionReason,
  }: TruckDocumentRejectPayload) => {
    try {
      await rejectTruckDocument({ truckId, documentType, rejectionReason });
      await queryClient.invalidateQueries({
        queryKey: ["truck-document-list"],
      });
      setIsRejectModalOpen(false);
      setRejectionReason("");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      {isImageModalOpen && (
        <Modal onClick={() => setIsImageModalOpen(false)}>
          <img
            src={item.imageUrls[0]}
            alt="사업자 등록증 이미지"
            className="max-h-130 w-full max-w-180"
          />
          <div className="mt-6">
            <Modal.Cancel onClick={() => setIsImageModalOpen(false)}>
              닫기
            </Modal.Cancel>
          </div>
        </Modal>
      )}

      {isRejectModalOpen && (
        <Modal
          onClick={() => setIsRejectModalOpen(false)}
          className="max-w-245 items-stretch px-10 py-8"
        >
          <div className="mx-auto w-full max-w-180">
            <Modal.Header
              onClick={() => setIsRejectModalOpen(false)}
              className="border-border-control text-ui-title text-fg-primary border-b px-0 pt-0 pb-4"
            >
              반려
            </Modal.Header>

            <div className="border-border-control mt-4 overflow-hidden rounded-lg border">
              <div className="grid grid-cols-[130px_1fr]">
                <div className="bg-bg-subtle text-fg-secondary text-ui-base px-6 py-4 text-left font-semibold">
                  사유
                </div>
                <div className="bg-bg-control px-3 py-3">
                  <textarea
                    value={
                      isRejectedStatus
                        ? (item.rejectionReason ?? "")
                        : rejectionReason
                    }
                    onChange={(event) =>
                      setRejectionReason(event.target.value.slice(0, 20))
                    }
                    disabled={isRejectedStatus}
                    maxLength={20}
                    placeholder="반려 사유를 입력하세요"
                    className="border-border-control bg-bg-control text-fg-primary placeholder:text-fg-muted focus:border-focus-ring focus:ring-focus-ring/30 disabled:bg-bg-subtle text-ui-base h-56 w-full resize-none rounded-lg border px-4 py-3 leading-6 outline-none focus:ring-2"
                  />
                </div>
              </div>
            </div>

            <Modal.ButtonLayout className="mt-7 gap-4 px-0 pb-0">
              {isRejectedStatus ? (
                <Button
                  onClick={() => {
                    setIsRejectModalOpen(false);
                  }}
                >
                  닫기
                </Button>
              ) : (
                <>
                  <Button
                    variant="primary"
                    className="min-w-32"
                    disabled={isRejectSubmitDisabled}
                    onClick={() => {
                      void handleReject({
                        truckId: item.truckId,
                        documentType: item.documentType,
                        rejectionReason: trimmedRejectionReason,
                      });
                    }}
                  >
                    등록
                  </Button>
                  <Modal.Cancel
                    onClick={() => setIsRejectModalOpen(false)}
                    className="min-w-32"
                  >
                    취소
                  </Modal.Cancel>
                </>
              )}
            </Modal.ButtonLayout>
          </div>
        </Modal>
      )}

      <span>{item.no}</span>
      <span>{item.nickname || "-"}</span>
      <span>{item.phone || "-"}</span>
      <span>
        {formatBusinessRegistrationNumber(item.businessRegistrationNumber)}
      </span>
      <span>{item.representativeName}</span>
      <span>{item.businessName}</span>
      <span>{formatDateTime(item.openingDate)}</span>
      <span className="flex items-center justify-center">
        {item.imageUrls.length > 0 ? (
          <button
            type="button"
            onClick={() => setIsImageModalOpen(true)}
            className="border-border-control hover:border-brand cursor-zoom-in overflow-hidden rounded-md border transition-colors"
            aria-label="사업자 등록증 이미지 크게 보기"
          >
            <img
              src={item.imageUrls[0]}
              alt="사업자 등록증 미리보기"
              className="h-16 w-12 object-cover object-top"
            />
          </button>
        ) : (
          "-"
        )}
      </span>
      <span className="flex justify-center">
        {item.status === "APPROVED" ? (
          <StatusBadge tone={STATUS_TONE[item.status]}>
            {item.statusLabel}
          </StatusBadge>
        ) : (
          <button
            type="button"
            className="cursor-pointer rounded-full transition-opacity hover:opacity-80"
            onClick={() => {
              if (item.status === "PENDING") {
                setRejectionReason("");
              }
              setIsRejectModalOpen(true);
            }}
          >
            <StatusBadge tone={STATUS_TONE[item.status]}>
              {item.statusLabel}
            </StatusBadge>
          </button>
        )}
      </span>
      <span className="tabular-nums">{formatDateTime(item.requestedAt)}</span>
      <span className="tabular-nums">{formatDateTime(item.processedAt)}</span>

      {item.status === "PENDING" ? (
        <span className="flex w-full min-w-0 flex-col gap-1">
          <ActionButton
            label="승인"
            variant="primary"
            onClick={() => {
              void handleApprove({
                truckId: item.truckId,
                documentType: item.documentType,
              });
            }}
          />
          <ActionButton
            label="반려"
            variant="danger"
            onClick={() => {
              setRejectionReason("");
              setIsRejectModalOpen(true);
            }}
          />
        </span>
      ) : (
        <span>-</span>
      )}
    </>
  );
}

export default TableRow;
