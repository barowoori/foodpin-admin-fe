import KakakoImg from "../assets/kakako.png";
import LoginImg from "../assets/loginImg.png";
import { getKakaoLoginUrl } from "../apis";

function LoginPage() {
  const handleKakaoLogin = () => {
    const loginUrl = getKakaoLoginUrl();
    window.location.href = loginUrl;
  };

  return (
    <div className="bg-bg-inverse flex min-h-dvh items-center justify-center px-6">
      <div className="flex w-full max-w-sm flex-col items-center gap-10">
        <div className="flex flex-col items-center gap-3">
          <img src={LoginImg} alt="Foodpin" className="w-45" />
          <span className="font-pretendard tracking-brand text-ui-sm font-medium text-white/60">
            관리자 콘솔
          </span>
        </div>
        <div className="flex w-full items-center gap-3 text-xs text-white/40">
          <span className="h-px flex-1 bg-white/15" />
          SNS 계정으로 간편 로그인
          <span className="h-px flex-1 bg-white/15" />
        </div>
        <button
          type="button"
          onClick={handleKakaoLogin}
          className="font-pretendard tracking-brand leading-brand bg-brand-kakao flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-semibold text-[#191919] transition hover:brightness-95"
        >
          <img src={KakakoImg} alt="kakao" className="w-4" />
          <span>카카오로 로그인</span>
        </button>
      </div>
    </div>
  );
}

export default LoginPage;
