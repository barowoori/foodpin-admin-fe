import { Button } from "../components";
import { useNavigate } from "react-router";

function UnauthorizedAccessPage() {
  const navigate = useNavigate();

  const handleMoveToLogin = () => {
    navigate("/login", { replace: true });
  };

  return (
    <div className="bg-bg-app font-pretendard flex min-h-dvh items-center justify-center px-4 py-4">
      <div className="border-border-control bg-bg-control w-full max-w-100 rounded-2xl border px-8 py-8 text-center shadow-card">
        <h1 className="text-fg-primary text-ui-heading font-bold tracking-[-0.01em]">
          접근 권한이 없습니다
        </h1>

        <p className="text-fg-subtle mt-3 text-ui-sm leading-6 font-medium whitespace-pre-line">
          현재 계정은 관리자 권한이 없어 서비스에 접근할 수 {"\n"}없습니다.
          권한이 필요하면 관리자에게 문의해주세요.
        </p>

        <div className="mt-7 flex justify-center">
          <Button
            onClick={handleMoveToLogin}
            variant="primary"
            size="lg"
            className="w-full max-w-72 min-w-0"
          >
            로그인 화면으로 이동
          </Button>
        </div>
      </div>
    </div>
  );
}

export default UnauthorizedAccessPage;
