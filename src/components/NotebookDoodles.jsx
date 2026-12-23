import { useState } from "react";
import luumyMascotImg from "../assets/luumy-mascot.png";

export function PaperclipDoodle({ className = "", side = "right" }) {
  return (
    <svg
      className={`nb-paperclip ${side === "left" ? "nb-paperclip-left" : ""} ${className}`}
      width="24"
      height="38"
      viewBox="0 0 22 36"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M15.5 11.5V25.5C15.5 28.5376 13.0376 31 10 31C6.96243 31 4.5 28.5376 4.5 25.5V8.5C4.5 5.46243 6.96243 3 10 3C13.0376 3 15.5 5.46243 15.5 8.5V23.5C15.5 25.1569 14.1569 26.5 12.5 26.5C10.8431 26.5 9.5 25.1569 9.5 23.5V10.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TapeStrip({ className = "", style = undefined }) {
  return <span className={`nb-tape ${className}`} style={style} aria-hidden="true" />;
}

export function HandUnderline({ width = 140, color = "#9fc0d4", className = "" }) {
  return (
    <svg
      className={className}
      width={width}
      height="10"
      viewBox="0 0 140 10"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M2 6.5C28 2.2 58 8.2 88 4.4C108 2.1 124 6.2 138 4.2"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SparkleDoodle({ size = 22, color = "#7ea1b8", className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2.5C12.3 7.8 14.2 11.7 20.5 12C14.2 12.3 12.3 16.2 12 21.5C11.7 16.2 9.8 12.3 3.5 12C9.8 11.7 11.7 7.8 12 2.5Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MiniStarsDoodle({ className = "" }) {
  return (
    <svg
      className={className}
      width="46"
      height="26"
      viewBox="0 0 46 26"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10 4L11.5 8.8L16.5 10.2L11.5 11.6L10 16.4L8.5 11.6L3.5 10.2L8.5 8.8L10 4Z"
        stroke="#6387a0"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="26" cy="18" r="2.2" stroke="#85a4b8" strokeWidth="1.3" />
      <path
        d="M36 5L37.1 8.4L40.5 9.5L37.1 10.6L36 14L34.9 10.6L31.5 9.5L34.9 8.4L36 5Z"
        stroke="#c58a78"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CurvedArrowDoodle({ className = "" }) {
  return (
    <svg
      className={className}
      width="46"
      height="24"
      viewBox="0 0 46 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 17C14 5 29 5 41 13M41 13L35 14M41 13L38 7"
        stroke="#7a98ac"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function OpenBookDoodle({ size = 24, color = "#5b7c93", className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 28 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 6.5C11.5 4.8 7.5 4.2 3 5.2V19.2C7.5 18.2 11.5 18.8 14 20.5C16.5 18.8 20.5 18.2 25 19.2V5.2C20.5 4.2 16.5 4.8 14 6.5ZM14 6.5V20.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Spiral notebook rings down the left side of a card (inspired by Today's Plan in reference).
 */
export function SpiralRings({ count = 5, className = "" }) {
  return (
    <div className={`nb-spiral-rail ${className}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <span className="nb-spiral-ring" key={idx} />
      ))}
    </div>
  );
}

/**
 * Delicate potted plant sketch (bottom-left of sidebar in reference).
 */
export function PottedPlantDoodle({ size = 64, className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden="true"
    >
      {/* Pot */}
      <path
        d="M22 46H50L45 64H27L22 46Z"
        fill="#d9e6ef"
        stroke="#4f6d82"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect
        x="19"
        y="42"
        width="34"
        height="5"
        rx="2"
        fill="#e7f0f6"
        stroke="#4f6d82"
        strokeWidth="1.5"
      />
      {/* Stems & leaves */}
      <path d="M36 42V22" stroke="#4f6d82" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M36 33C29 31 24 25 22 18C29 19 34 25 36 33Z"
        fill="#e4edf3"
        stroke="#4f6d82"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M36 30C43 28 48 22 50 15C43 16 38 22 36 30Z"
        fill="#e4edf3"
        stroke="#4f6d82"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M36 22C32 15 33 9 36 6C39 9 40 15 36 22Z"
        fill="#d9e6ef"
        stroke="#4f6d82"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Paper plane with dashed flight trail (bottom-right doodle in reference).
 */
export function PaperPlaneDoodle({ className = "" }) {
  return (
    <svg
      className={className}
      width="112"
      height="54"
      viewBox="0 0 112 54"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 24L44 12L32 39L24 29L12 24Z"
        fill="#edf3f7"
        stroke="#5f7e94"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M24 29L44 12" stroke="#5f7e94" strokeWidth="1.3" />
      <path
        d="M42 36C55 48 72 47 80 34C86 24 96 24 106 31"
        stroke="#8aa3b5"
        strokeWidth="1.3"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Small hand-sketched pencil doodle (quote card in reference).
 */
export function PencilDoodle({ size = 34, className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 38 38"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M27.5 6.5L31.5 10.5L13 29L7.5 30.5L9 25L27.5 6.5Z"
        fill="#f3e9d3"
        stroke="#5e7c91"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M24 10L28 14" stroke="#5e7c91" strokeWidth="1.4" />
      <path d="M9 25L13 29" stroke="#5e7c91" strokeWidth="1.3" />
    </svg>
  );
}

/**
 * Simple botanical line-art flower doodle (bottom-right of Today's Plan in reference).
 */
export function FlowerDoodle({ size = 40, className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
    >
      <path d="M22 40V22" stroke="#6c899e" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="22" cy="14" r="3.4" fill="#f7e7da" stroke="#6c899e" strokeWidth="1.3" />
      <circle cx="22" cy="7.5" r="3.2" stroke="#6c899e" strokeWidth="1.25" />
      <circle cx="28" cy="11.5" r="3.2" stroke="#6c899e" strokeWidth="1.25" />
      <circle cx="16" cy="11.5" r="3.2" stroke="#6c899e" strokeWidth="1.25" />
      <circle cx="26.5" cy="18.2" r="3.2" stroke="#6c899e" strokeWidth="1.25" />
      <circle cx="17.5" cy="18.2" r="3.2" stroke="#6c899e" strokeWidth="1.25" />
      <path
        d="M22 33C17 31 15 27 14 25C18 25 21 28 22 33Z"
        stroke="#6c899e"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The user's uploaded luumy headphone-bunny sticker logo & mascot!
 */
export function BunnyMascot({ size = 96, className = "", src = luumyMascotImg }) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className={className}
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.28),
          background: "#e9f1f6",
          border: "1px solid #d2e0ea",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-serif)",
          color: "#29465e",
          fontWeight: 600,
          fontSize: Math.round(size * 0.42),
        }}
        aria-label="luumy logo"
      >
        l
      </div>
    );
  }

  return (
    <img
      src={src}
      alt="luumy bunny mascot"
      width={size}
      height={size}
      className={className}
      onError={() => setImgError(true)}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        userSelect: "none",
        display: "block",
        flexShrink: 0,
        filter: "drop-shadow(0 3px 6px rgba(41, 70, 94, 0.11))",
      }}
    />
  );
}
