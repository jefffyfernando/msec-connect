import React, { createContext, useContext, useState } from 'react';
const defaultLogoImg = '/mseclogo(1).png';

interface BrandingContextType {
  schoolName: string;
  tagline: string;
  customLogoUrl: string | null;
  activeLogo: string;
  updateSchoolName: (name: string) => void;
  updateTagline: (tagline: string) => void;
  updateLogo: (dataUrl: string) => void;
  resetLogo: () => void;
  resetAllBranding: () => void;
}

const DEFAULT_SCHOOL_NAME = 'Meenakshi Sundararajan Engineering College';
const DEFAULT_TAGLINE = 'Labor Omnia Vincit • Excellence in Engineering';

const brandingGlobal = globalThis as typeof globalThis & {
  __MSEC_BRANDING_CONTEXT__?: React.Context<BrandingContextType | undefined>;
};

export const BrandingContext =
  brandingGlobal.__MSEC_BRANDING_CONTEXT__ ??
  (brandingGlobal.__MSEC_BRANDING_CONTEXT__ = createContext<BrandingContextType | undefined>(undefined));

export const BrandingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [schoolName, setSchoolName] = useState<string>(() => {
    try {
      return localStorage.getItem('msec_school_name') || DEFAULT_SCHOOL_NAME;
    } catch {
      return DEFAULT_SCHOOL_NAME;
    }
  });

  const [tagline, setTagline] = useState<string>(() => {
    try {
      return localStorage.getItem('msec_tagline') || DEFAULT_TAGLINE;
    } catch {
      return DEFAULT_TAGLINE;
    }
  });

  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem('msec_custom_logo') || null;
    } catch {
      return null;
    }
  });

  const updateSchoolName = (name: string) => {
    setSchoolName(name);
    try {
      localStorage.setItem('msec_school_name', name);
    } catch {}
  };

  const updateTagline = (newTagline: string) => {
    setTagline(newTagline);
    try {
      localStorage.setItem('msec_tagline', newTagline);
    } catch {}
  };

  const updateLogo = (dataUrl: string) => {
    setCustomLogoUrl(dataUrl);
    try {
      localStorage.setItem('msec_custom_logo', dataUrl);
    } catch {}
  };

  const resetLogo = () => {
    setCustomLogoUrl(null);
    try {
      localStorage.removeItem('msec_custom_logo');
    } catch {}
  };

  const resetAllBranding = () => {
    setSchoolName(DEFAULT_SCHOOL_NAME);
    setTagline(DEFAULT_TAGLINE);
    setCustomLogoUrl(null);
    try {
      localStorage.removeItem('msec_school_name');
      localStorage.removeItem('msec_tagline');
      localStorage.removeItem('msec_custom_logo');
    } catch {}
  };

  return (
    <BrandingContext.Provider
      value={{
        schoolName,
        tagline,
        customLogoUrl,
        activeLogo: customLogoUrl || defaultLogoImg,
        updateSchoolName,
        updateTagline,
        updateLogo,
        resetLogo,
        resetAllBranding,
      }}
    >
      {children}
    </BrandingContext.Provider>
  );
};

export const useBranding = (): BrandingContextType => {
  const context = useContext(BrandingContext);
  if (!context) {
    throw new Error('useBranding must be used within a BrandingProvider');
  }
  return context;
};

