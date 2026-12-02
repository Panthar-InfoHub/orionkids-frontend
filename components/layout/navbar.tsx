"use client";

import Link from "next/link";
import Image from "next/image";
import { SITE_CONFIG } from "@/lib/constants";
import {
  Menu,
  X,
  LayoutDashboard,
  Users,
  LogOut,
  ChevronDown,
  Baby,
  Clock,
  FileText,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import {
  fetchCurrentUserProfile,
  performSignOut,
  getRouteForUserProfile,
  type UserProfile,
} from "@/lib/api/auth";
import { ProfileAvatar } from "@/components/shared/profile-avatar";

export interface NavbarProps {
  className?: string;
}

export function Navbar({ className = "bg-white border-slate-200" }: NavbarProps) {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Authoritative admin detection: requires valid Better Auth session + backend role === "ADMIN" + status === "ACTIVE"
  const { data: session, isPending: isSessionPending } = useSession();
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState<UserProfile | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setAdminDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setAdminDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Robust admin verification: only query backend if an authenticated session actually exists
  useEffect(() => {
    let isCancelled = false;

    if (isSessionPending) {
      return;
    }

    if (!session?.user?.id) {
      setCurrentUser(null);
      setIsAdmin(false);
      setAdminUser(null);
      return;
    }

    async function verifyAdminStatus() {
      try {
        const profile = await fetchCurrentUserProfile();
        if (!isCancelled) {
          setCurrentUser(profile);
          if (profile?.role === "ADMIN" && profile?.status === "ACTIVE") {
            setIsAdmin(true);
            setAdminUser(profile);
          } else {
            setIsAdmin(false);
            setAdminUser(null);
          }
        }
      } catch {
        if (!isCancelled) {
          setCurrentUser(null);
          setIsAdmin(false);
          setAdminUser(null);
        }
      }
    }

    verifyAdminStatus();

    return () => {
      isCancelled = true;
    };
  }, [session?.user?.id, isSessionPending]);

  const navLinks = SITE_CONFIG.navLinks;

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateNavbar = () => {
      const currentScrollY = window.scrollY;

      // Keep navbar visible if mobile drawer or admin dropdown is open
      if (mobileMenuOpen || adminDropdownOpen) {
        setIsVisible(true);
        lastScrollY = currentScrollY;
        ticking = false;
        return;
      }

      // Always show navbar near top of the page
      if (currentScrollY <= 60) {
        setIsVisible(true);
        lastScrollY = currentScrollY;
        ticking = false;
        return;
      }

      const diff = currentScrollY - lastScrollY;

      if (diff > 8) {
        setIsVisible(false);
      } else if (diff < -8) {
        setIsVisible(true);
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateNavbar);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [mobileMenuOpen, adminDropdownOpen]);

  return (
    <>
      <header
        className={`w-full border-b sticky top-0 z-40 transition-transform duration-300 ease-in-out will-change-transform ${className} ${
          isVisible ? "translate-y-0 shadow-sm" : "-translate-y-full pointer-events-none"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] sm:h-[76px] lg:h-[84px] xl:h-[90px] 2xl:h-[96px] flex items-center justify-between gap-4 lg:gap-6">
          {/* Brand Logo & Pill Tag */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <Link
              href="/"
              className="flex items-center shrink-0"
              aria-label="OrionKids Home"
            >
              <Image
                src="/svg/Logo.svg"
                alt="OrionKids Logo"
                width={115}
                height={61}
                priority
                className="w-[104px] sm:w-[120px] lg:w-[132px] xl:w-[148px] 2xl:w-[160px] h-auto object-contain shrink-0"
              />
            </Link>

            {/* Tagline Pill */}
            <div
              className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1 h-[22px] rounded-full bg-[#D8F3FF] text-[#0A1D3D] border-[1.5px] border-[#0A1D3D] whitespace-nowrap shrink-0"
              style={{
                fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
              }}
            >
              <span className="text-[10px] leading-none">🚀</span>
              <span className="text-[9.5px] font-[800] tracking-[0.2px] uppercase leading-none text-[#0A1D3D]">
                {SITE_CONFIG.tagline}
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav
            className="hidden lg:flex items-center gap-5 xl:gap-7 shrink-0"
            aria-label="Main Navigation"
            style={{ fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif" }}
          >
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-[14px] font-[700] leading-none tracking-normal transition-colors relative py-1 whitespace-nowrap flex items-center gap-1.5 hover:text-[#00BCD4] ${
                    isActive
                      ? "text-[#00BCD4] after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-[2px] after:bg-[#00BCD4] after:rounded-full"
                      : "text-[#0A1D3D]"
                  }`}
                  style={{
                    fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
                    lineHeight: "100%",
                  }}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {isAdmin ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setAdminDropdownOpen((prev) => !prev)}
                  className="px-4 xl:px-5 h-[42px] rounded-[14px] bg-[#0A1D3D] hover:bg-[#122b54] text-white font-[800] text-[13px] xl:text-[14px] border-2 border-[#0A1D3D] shadow-[2px_2px_0px_#FFE066] hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer select-none"
                  style={{ fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif" }}
                  aria-expanded={adminDropdownOpen}
                  title="Admin Dashboard Options"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#00BCD4]" />
                  <span>Dashboard</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-300 transition-transform duration-200 ${
                      adminDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Admin Dashboard Options Dropdown */}
                {adminDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border-2 border-[#0A1D3D] shadow-[4px_4px_0px_#0A1D3D] py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    {/* Admin User Header */}
                    <div className="px-4 pb-3 border-b border-slate-100 flex items-center gap-3">
                      <ProfileAvatar
                        src={adminUser?.image}
                        name={adminUser?.name}
                        size="md"
                        shape="circle"
                        borderClassName="border-2 border-[#00BCD4] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-black text-xs text-[#0A1D3D] truncate block">
                            {adminUser?.name || "Administrator"}
                          </span>
                          <span className="px-1.5 py-0.2 rounded-md bg-purple-100 text-purple-800 text-[9px] font-black uppercase shrink-0">
                            ADMIN
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-medium truncate block">
                          {adminUser?.email || ""}
                        </span>
                      </div>
                    </div>

                    {/* Dashboard Option */}
                    <div className="py-2 px-1.5 space-y-0.5">
                      <div className="px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Admin Portal
                      </div>

                      <Link
                        href="/admin"
                        onClick={() => setAdminDropdownOpen(false)}
                        className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#E0F7FA] text-[#00838F] flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#00BCD4] group-hover:text-white transition-colors">
                          <Users className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="block text-xs font-black text-[#0A1D3D] group-hover:text-[#00BCD4] transition-colors">
                            Admin Dashboard & Statistics
                          </span>
                          <span className="block text-[11px] text-slate-400 font-medium leading-tight mt-0.5">
                            Live user statistics, accounts & quest telemetry
                          </span>
                        </div>
                      </Link>
                    </div>

                    {/* Sign Out Action */}
                    <div className="pt-2 px-1.5 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={async () => {
                          setAdminDropdownOpen(false);
                          await performSignOut();
                        }}
                        className="w-full flex items-center gap-2.5 p-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span>Sign Out of Admin</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : currentUser ? (
              <div className="flex items-center gap-2.5">
                <ProfileAvatar
                  src={currentUser.image}
                  name={currentUser.name}
                  size="sm"
                  shape="circle"
                  borderClassName="border-2 border-[#0A1D3D] shadow-xs"
                />
                {(() => {
                  const userDestination = getRouteForUserProfile(currentUser);
                  const isPending =
                    currentUser.status === "PENDING" ||
                    currentUser.accessRequestStatus === "PENDING";
                  const isTerms = currentUser.termsAccepted === false;

                  return (
                    <Link
                      href={userDestination}
                      className="px-4 xl:px-5 h-[42px] rounded-[14px] bg-[#0A1D3D] hover:bg-[#122b54] text-white font-[800] text-[13px] xl:text-[14px] border-2 border-[#0A1D3D] shadow-[2px_2px_0px_#FFE066] hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer select-none"
                      style={{ fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif" }}
                    >
                      {isPending ? (
                        <>
                          <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
                          <span>Under Review</span>
                        </>
                      ) : isTerms ? (
                        <>
                          <FileText className="w-4 h-4 text-cyan-400" />
                          <span>Accept Terms</span>
                        </>
                      ) : (
                        <>
                          <Baby className="w-4 h-4 text-[#00BCD4]" />
                          <span>Dashboard</span>
                        </>
                      )}
                    </Link>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => performSignOut()}
                  className="p-2 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="px-5 xl:px-6 h-[42px] rounded-[14px] bg-[#FFD028] hover:bg-[#FFC524] text-[#0A1D3D] font-[800] text-[13px] xl:text-[14px] border-2 border-[#0A1D3D] shadow-[2px_2px_0px_#0A1D3D] hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center whitespace-nowrap cursor-pointer select-none"
                style={{ fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif" }}
              >
                <span>Sign In</span>
              </Link>
            )}
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#0A1D3D] hover:bg-[#E0F2FE] rounded-xl transition-colors shrink-0 cursor-pointer"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden bg-white border-b-2 border-[#0A1D3D] px-6 py-6 flex flex-col gap-4 animate-in slide-in-from-top-4 duration-200"
            style={{ fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif" }}
          >
            {/* If Admin, show Admin Dashboard Card */}
            {isAdmin && (
              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-[#0A1D3D] shadow-[2px_2px_0px_#0A1D3D] mb-1">
                <div className="flex items-center gap-2.5 mb-3">
                  <ProfileAvatar
                    src={adminUser?.image}
                    name={adminUser?.name}
                    size="sm"
                    shape="circle"
                    borderClassName="border-2 border-[#00BCD4] shadow-xs"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-xs text-[#0A1D3D] truncate block">
                        {adminUser?.name || "Administrator"}
                      </span>
                      <span className="px-1.5 py-0.2 rounded-md bg-purple-100 text-purple-800 text-[9px] font-black uppercase shrink-0">
                        ADMIN
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium truncate block">
                      {adminUser?.email || ""}
                    </span>
                  </div>
                </div>

                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full h-[40px] rounded-xl bg-[#0A1D3D] hover:bg-[#122b54] text-white font-[800] text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#00BCD4]" />
                  <span>Go to Admin Dashboard</span>
                </Link>

                <div className="mt-2.5 pt-2 border-t border-slate-200/80 flex justify-between items-center text-[11px]">
                  <span className="text-slate-500 font-bold">Admin Operations</span>
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await performSignOut();
                    }}
                    className="text-rose-600 font-bold hover:underline cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
            {/* If regular authenticated parent, show Parent Dashboard Card */}
            {!isAdmin && currentUser && (
              <div className="p-4 rounded-2xl bg-cyan-50 border-2 border-[#0A1D3D] shadow-[2px_2px_0px_#0A1D3D] mb-1">
                <div className="flex items-center gap-2.5 mb-3">
                  <ProfileAvatar
                    src={currentUser.image}
                    name={currentUser.name}
                    size="sm"
                    shape="circle"
                    borderClassName="border-2 border-[#0A1D3D] shadow-xs"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-black text-xs text-[#0A1D3D] truncate block">
                      {currentUser.name || "Parent Account"}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium truncate block">
                      {currentUser.email}
                    </span>
                  </div>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full h-[40px] rounded-xl bg-[#0A1D3D] hover:bg-[#122b54] text-white font-[800] text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Baby className="w-3.5 h-3.5 text-[#00BCD4]" />
                  <span>Dashboard</span>
                </Link>
                <div className="mt-2 pt-2 border-t border-cyan-100 flex justify-end">
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await performSignOut();
                    }}
                    className="text-xs text-rose-600 font-bold hover:underline"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}

            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-[15px] font-[700] py-1 transition-colors flex items-center justify-between ${
                    isActive ? "text-[#00BCD4]" : "text-[#0A1D3D] hover:text-[#00BCD4]"
                  }`}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {!currentUser && (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full h-[46px] rounded-[14px] bg-[#FFD028] hover:bg-[#FFC524] text-[#0A1D3D] font-[800] text-sm border-2 border-[#0A1D3D] shadow-[2px_2px_0px_#0A1D3D] flex items-center justify-center cursor-pointer select-none"
                >
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}

