import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { getInfo, type MemberInfo } from "../apis";
import { useAuthStore } from "../stores";

const NAV_ITEMS = [
  { to: "/business", label: "사업자등록 관리" },
  { to: "/trucks", label: "푸드트럭 관리" },
  { to: "/events", label: "행사 관리" },
] as const;

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `relative rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors ${
    isActive
      ? "bg-brand-soft text-brand-strong font-semibold"
      : "text-fg-subtle hover:bg-bg-subtle hover:text-fg-primary font-medium"
  }`;
}

function NavLinks() {
  return (
    <>
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} className={navLinkClass}>
          {item.label}
        </NavLink>
      ))}
    </>
  );
}

function Header() {
  const navigate = useNavigate();
  const clearTokens = useAuthStore((state) => state.clearTokens);
  const [info, setInfo] = useState<MemberInfo | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const nickname = info?.nickname ?? "Admin";
  const fallbackInitial = nickname.slice(0, 1);

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const res = await getInfo();
        setInfo(res);
      } catch (error) {
        console.error("Failed to fetch member info", error);
      }
    };

    fetchInfo();
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    setIsMenuOpen(false);
    clearTokens();
    navigate("/login", { replace: true });
  };

  return (
    <header className="border-border-control text-fg-primary sticky top-0 z-20 w-full border-b bg-bg-control/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-270 flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between lg:px-2">
        <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-start sm:gap-8">
          <button
            type="button"
            onClick={() => navigate("/business")}
            className="flex cursor-pointer items-center gap-2"
          >
            <span className="bg-bg-inverse border-border-control grid h-8 w-8 place-items-center rounded-lg border">
              <img src="/logo.png" alt="" className="h-6 w-6 object-contain" />
            </span>
            <span className="font-pretendard tracking-brand text-ui-base leading-none font-extrabold whitespace-nowrap">
              <span className="text-brand">Food</span>
              <span className="text-brand-strong">Pin</span>
            </span>
            <span className="bg-bg-subtle text-fg-subtle rounded-md px-1.5 py-0.5 text-ui-xs font-semibold">
              Admin
            </span>
          </button>

          <nav className="hidden items-center gap-1 sm:flex">
            <NavLinks />
          </nav>
        </div>

        <div ref={menuRef} className="relative self-end sm:self-auto">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="hover:bg-bg-subtle border-border-control flex cursor-pointer items-center gap-2.5 rounded-full border bg-bg-control py-1 pr-3 pl-1 whitespace-nowrap transition-colors"
          >
            {info?.image ? (
              <img
                src={info.image}
                alt={nickname}
                className="h-7 w-7 rounded-full object-cover"
              />
            ) : (
              <div className="bg-brand-soft text-brand-strong flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold">
                {fallbackInitial}
              </div>
            )}
            <span className="text-ui-sm leading-tight font-semibold">
              {nickname}
            </span>
          </button>

          <div
            role="menu"
            className={`border-border-control shadow-pop absolute right-0 mt-2 min-w-32 rounded-xl border bg-bg-control p-1 transition-all duration-150 ${
              isMenuOpen
                ? "visible translate-y-0 opacity-100"
                : "pointer-events-none invisible -translate-y-1 opacity-0"
            }`}
          >
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="text-danger hover:bg-danger-soft w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium"
            >
              로그아웃
            </button>
          </div>
        </div>

        <nav className="-mx-1 flex w-full items-center gap-1 overflow-x-auto sm:hidden">
          <NavLinks />
        </nav>
      </div>
    </header>
  );
}

export default Header;
