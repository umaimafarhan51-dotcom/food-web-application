"use client";

import React from "react";

interface ZestoraLogoProps {
  variant?: "primary" | "dark" | "light" | "icon" | "monochrome";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function ZestoraLogo({
  variant = "primary",
  size = "md",
  showTagline = false,
}: ZestoraLogoProps) {
  const iconSizes = { sm: 32, md: 40, lg: 52 };
  const textSizes = { sm: "text-lg", md: "text-xl", lg: "text-3xl" };
  const px = iconSizes[size];

  const isDarkBg = variant === "dark" || variant === "light";
  const bgFill =
    variant === "monochrome" ? "#1A1A1A" : variant === "light" ? "#FFFFFF" : "#1A1A1A";
  const accentFill = variant === "monochrome" ? "#FFFFFF" : "#A3FF12";
  const bowlFill =
    variant === "monochrome" ? "#FFFFFF" : variant === "light" ? "#1A1A1A" : "#FFFFFF";
  const faceStroke = variant === "monochrome" ? "#1A1A1A" : "#1A1A1A";
  const wordmarkColor = isDarkBg ? "text-white" : "text-charcoal";

  const iconMark = (
    <svg
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="18" fill={bgFill} />
      {/* Delivery motion lines */}
      <path
        d="M11 36.5C8.8 36.5 7.5 35.2 7.5 33.8C7.5 32.4 8.8 31 11.8 31H17.5"
        stroke={accentFill}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M13 42.5H18.5"
        stroke={accentFill}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Friendly smiling cloche/bowl mascot */}
      <circle cx="35.5" cy="18.5" r="3.5" fill={accentFill} />
      <path
        d="M21 36C21 26.8 27.5 21 35.5 21C43.5 21 50 26.8 50 36H21Z"
        fill={accentFill}
      />
      <path
        d="M19 38.5H52C52 44.6 46 48.8 35.5 48.8C25 48.8 19 44.6 19 38.5Z"
        fill={bowlFill}
      />
      <circle cx="30.5" cy="30.2" r="2.1" fill={faceStroke} />
      <circle cx="40.5" cy="30.2" r="2.1" fill={faceStroke} />
      <path
        d="M32 33.6C33 35.2 38 35.2 39 33.6"
        stroke={faceStroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );

  if (variant === "icon") {
    return iconMark;
  }

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {iconMark}
      <span className="flex flex-col leading-none">
        <span
          className={`font-poppins font-extrabold tracking-tight ${textSizes[size]} ${wordmarkColor} inline-flex items-center`}
        >
          ZEST
          <span className="relative mx-[0.02em] inline-flex items-center justify-center">
            <span
              className={`inline-block rounded-full border-[3.5px] ${
                size === "lg"
                  ? "h-[24px] w-[24px] border-[4.5px]"
                  : size === "sm"
                  ? "h-[14px] w-[14px] border-[3px]"
                  : "h-[17px] w-[17px] border-[3.5px]"
              } ${
                variant === "monochrome"
                  ? "border-current"
                  : isDarkBg
                  ? "border-lime-zest"
                  : "border-charcoal"
              }`}
            />
            <span
              className={`absolute rounded-full ${
                size === "lg" ? "h-2.5 w-2.5" : "h-1.5 w-1.5"
              } ${variant === "monochrome" ? "bg-current" : "bg-lime-zest"}`}
            />
          </span>
          RA
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[10px] font-medium uppercase tracking-[0.18em] ${
              isDarkBg ? "text-white/70" : "text-muted"
            }`}
          >
            Cravings. Delivered.
          </span>
        )}
      </span>
    </span>
  );
}
