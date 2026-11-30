import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { AnimatedInstitutionalLogo } from './AnimatedInstitutionalLogo';
import { LogOut, Shield, School } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { customLogoUrl, schoolName } = useBranding();

  return (
    <header className="h-16 bg-gradient-to-r from-white/60 via-white/38 to-pink-100/45 backdrop-blur-2xl backdrop-saturate-200 border-b border-white/85 sticky top-0 z-30 flex items-center justify-between px-6 transition-all shadow-[0_10px_28px_rgba(157,23,77,0.08),inset_0_1.5px_1px_rgba(255,255,255,0.96)]">
      <div className="flex items-center space-x-3.5">
        <div className="flex items-center space-x-3">
          <AnimatedInstitutionalLogo src={customLogoUrl || undefined} size="fill" surface="light" wrapperClassName="!w-11 !h-12 shrink-0" alt={`${schoolName} Logo`} />
          <div className="flex items-center space-x-2">
            <span className="hidden md:inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-pink-500/12 text-[#BE185D] rounded-full border border-pink-300/40 backdrop-blur-md">
              <span>
                {user?.portal_type === 'parent'
                  ? 'Alumni Portal'
                  : user?.portal_type === 'student'
                  ? 'Student Portal'
                  : 'Staff Campus'}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-3.5">
        {user && (
          <div className="flex items-center space-x-3 pr-3 border-r border-pink-200/50">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#831843] via-[#BE185D] to-[#F472B6] flex items-center justify-center text-white font-bold text-xs border border-white/80 shadow-[0_4px_12px_rgba(244,114,182,0.4)]">
              {user.full_name.charAt(0).toUpperCase()}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-[13px] font-semibold text-[#1F1220] leading-tight">
                {user.full_name}
              </div>
              <div className="text-[11px] text-[#7C5C6E] flex items-center space-x-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse"></span>
                <span>{user.roles.join(', ') || 'Authorized User'}</span>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          title="Sign Out"
          className="flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#831843] hover:text-white bg-white/60 hover:bg-gradient-to-r hover:from-[#831843] hover:to-[#F472B6] rounded-full transition-all border border-white/85 backdrop-blur-xl active:scale-95 shadow-[0_6px_16px_rgba(157,23,77,0.1),inset_0_1px_0_rgba(255,255,255,0.95)]"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};
