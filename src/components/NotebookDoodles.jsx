import { useState } from "react";
import bunnyMascotImg from "../assets/bunny-mascot.jpg";

export function PaperclipDoodle({ className = "", side = "right" }) {
  return (
    <svg
      className={`nb-paperclip ${side === "left" ? "nb-paperclip-left" : ""} ${className}`}
      width="22"
      height="36"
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

export function TapeStrip({ className = "" }) {
  return <span className={`nb-tape ${className}`} aria-hidden="true" />;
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

export function SparkleDoodle({ size = 22, color = "#b99a5b", className = "" }) {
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
        strokeWidth="1.6"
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
      width="44"
      height="24"
      viewBox="0 0 44 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10 4L11.4 8.6L16 10L11.4 11.4L10 16L8.6 11.4L4 10L8.6 8.6L10 4Z"
        stroke="#c49d56"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="25" cy="17" r="2" stroke="#7d9fb6" strokeWidth="1.3" />
      <path
        d="M34 5L35 8L38 9L35 10L34 13L33 10L30 9L33 8L34 5Z"
        stroke="#c58a78"
        strokeWidth="1.2"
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
        stroke="#88a3b5"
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
 * Hand-drawn minimal SVG bunny fallback used if the generated PNG isn't loaded.
 */
function BunnySvgFallback({ size = 96 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-label="EduSphere AI bunny mascot"
    >
      {/* Long ears */}
      <path
        d="M44 52C36 28 33 10 42 8C51 6 54 27 56 46"
        fill="#fffdfa"
        stroke="#29465e"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M45 43C40 28 39 17 43 16C47 15 49 27 51 41"
        fill="#f3ddd4"
      />
      <path
        d="M68 47C74 26 83 8 92 12C100 16 89 35 78 52"
        fill="#fffdfa"
        stroke="#29465e"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M74 43C79 29 85 18 89 20C92 22 85 34 78 46"
        fill="#f3ddd4"
      />
      {/* Head */}
      <ellipse
        cx="61"
        cy="66"
        rx="28"
        ry="24"
        fill="#fffdfa"
        stroke="#29465e"
        strokeWidth="2.1"
      />
      {/* Eyes */}
      <circle cx="51" cy="64" r="2.7" fill="#29465e" />
      <circle cx="71" cy="64" r="2.7" fill="#29465e" />
      <circle cx="52" cy="63" r="0.9" fill="#fff" />
      <circle cx="72" cy="63" r="0.9" fill="#fff" />
      {/* Cheeks */}
      <ellipse cx="43" cy="71" rx="5" ry="3" fill="#efc9bc" opacity="0.7" />
      <ellipse cx="79" cy="71" rx="5" ry="3" fill="#efc9bc" opacity="0.7" />
      {/* Nose & smile */}
      <path
        d="M58.5 70C60 72 62 72 63.5 70"
        fill="#d88e83"
        stroke="#29465e"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M61 72C60 75 56.5 76 55 74.5M61 72C62 75 65.5 76 67 74.5"
        stroke="#29465e"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Pastel blue scarf */}
      <path
        d="M39 87C50 93 72 93 83 87C85 92 84 98 81 100C69 104 51 104 40 99C37 96 37 91 39 87Z"
        fill="#d2e4ef"
        stroke="#29465e"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M67 98L72 112L80 109L75 96"
        fill="#c2d9e8"
        stroke="#29465e"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Tiny notebook */}
      <rect
        x="38"
        y="99"
        width="26"
        height="17"
        rx="2.5"
        transform="rotate(-8 38 99)"
        fill="#fbf8f0"
        stroke="#29465e"
        strokeWidth="1.8"
      />
      <line
        x1="51"
        y1="97"
        x2="53"
        y2="114"
        stroke="#9bb9ca"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function BunnyMascot({ size = 104, className = "", src = bunnyMascotImg }) {
  const [imgError, setImgError] = useState(false);

  if (!src || imgError) {
    return (
      <div className={className} style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <BunnySvgFallback size={size} />
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        overflow: "hidden",
        borderRadius: "18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        background: "transparent",
      }}
    >
      <img
        src={src}
        alt="EduSphere AI long-eared bunny mascot"
        width={size}
        height={size}
        onError={() => setImgError(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scale(1.62)",
          transformOrigin: "center 48%",
          mixBlendMode: "multiply",
          userSelect: "none",
          display: "block",
        }}
      />
    </div>
  );
}
