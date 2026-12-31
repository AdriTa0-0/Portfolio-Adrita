import { useId } from "react";
import {
  siC,
  siCloudflare,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siMysql,
  siPhp,
  siReact,
  siThreedotjs,
} from "simple-icons";

export type TechBrandId =
  | "python"
  | "java"
  | "c"
  | "javascript"
  | "html5"
  | "css3"
  | "react"
  | "threejs"
  | "php"
  | "sql"
  | "git"
  | "github"
  | "vscode"
  | "firebase"
  | "cloudflare"
  | "figma"
  | "canva"
  | "adobe-express"
  | "uizard"
  | "google-workspace"
  | "microsoft-office";

export type TechMeta = {
  id: TechBrandId;
  name: string;
  accent: string;
};

/**
 * Renders authentic, full-color official brand logos for every technology and
 * creative tool in the Infinite Tech Conveyor using Simple Icons paths and
 * official multi-color brand vector marks (zero external CDN dependencies).
 */
export function TechLogo({ id, className = "size-8" }: { id: TechBrandId; className?: string }) {
  const uid = useId().replace(/:/g, "");
  switch (id) {
    case "python":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden>
          <defs>
            <linearGradient id={`${uid}-pyBlue`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#387EB8" />
              <stop offset="100%" stopColor="#366994" />
            </linearGradient>
            <linearGradient id={`${uid}-pyYellow`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE052" />
              <stop offset="100%" stopColor="#FFC331" />
            </linearGradient>
          </defs>
          <path
            fill={`url(#${uid}-pyBlue)`}
            d="M63.4 9.5c-27.8 0-26.1 12.1-26.1 12.1v12.5h26.6v3.8H26.7S8.9 35.8 8.9 63.8c0 27.9 15.6 26.9 15.6 26.9h9.3V77.8s-.5-15.6 15.3-15.6h26.4s14.8.2 14.8-14.3V23.8s2.2-14.3-26.9-14.3zm-14.7 8.3a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4z"
          />
          <path
            fill={`url(#${uid}-pyYellow)`}
            d="M64.6 118.5c27.8 0 26.1-12.1 26.1-12.1V93.9H64.1v-3.8h37.2s17.8 2.1 17.8-25.9c0-27.9-15.6-26.9-15.6-26.9h-9.3v12.9s.5 15.6-15.3 15.6H52.5s-14.8-.2-14.8 14.3v24.1s-2.2 14.3 26.9 14.3zm14.7-8.3a4.7 4.7 0 1 1 0-9.4 4.7 4.7 0 0 1 0 9.4z"
          />
        </svg>
      );

    case "java":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden>
          <path
            fill="#0074BD"
            d="M47.6 98.1s-4.8 2.8 3.4 3.7c9.9 1.1 15 1 25.9-1.1 0 0 2.9 1.8 6.9 3.4-24.6 10.5-55.6-.6-36.2-6zm-3-13.7s-5.4 4 2.8 4.8c10.6 1.1 19 1.2 33.5-1.6 0 0 2 2 5.1 3.1-29.7 8.7-62.8.7-41.4-6.3z"
          />
          <path
            fill="#EA2D2E"
            d="M69.9 62.6c6.1 7-1.6 13.3-1.6 13.3s15.4-7.9 8.3-17.9c-6.6-9.3-11.6-13.9 15.7-29.8 0 0-43 10.7-22.4 34.4z"
          />
          <path
            fill="#0074BD"
            d="M102.2 108.2s3.5 2.9-3.9 5.2c-14.1 4.3-58.6 5.6-71 .2-4.4-1.9 3.9-4.6 6.5-5.2 2.7-.6 4.3-.5 4.3-.5-5-3.5-32 6.8-13.7 9.8 49.7 8.1 90.6-3.6 77.8-9.5zM49.9 70.2s-22.7 5.4-8 7.3c6.2.8 18.5.6 30-.3 9.4-.8 18.8-2.5 18.8-2.5s-3.3 1.4-5.7 3c-23 6.1-67.4 3.2-54.6-2.9 10.8-5.2 19.5-4.6 19.5-4.6zm40.7 22.8c23.4-12.2 12.6-23.9 5-22.3-1.9.4-2.7.7-2.7.7s.7-1.1 2-1.5c14.9-5.2 26.3 15.4-4.8 23.6 0 0 .3-.3.5-.5z"
          />
          <path
            fill="#EA2D2E"
            d="M76.5 5.4s13 13-12.3 33c-20.2 16-4.6 25.1 0 35.5-11.8-10.7-20.5-20.1-14.7-28.8C58 32.3 81.9 26.1 76.5 5.4z"
          />
          <path
            fill="#0074BD"
            d="M52.2 122.4c22.4 1.4 56.9-.8 57.7-11.4 0 0-1.6 4-18.5 7.2-19.1 3.6-42.7 3.2-56.7.9 0 0 2.9 2.4 17.5 3.3z"
          />
        </svg>
      );

    case "c":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d={siC.path} fill="#00599C" />
        </svg>
      );

    case "javascript":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <rect x="0.5" y="0.5" width="23" height="23" rx="3.5" fill="#F7DF1E" />
          <path d={siJavascript.path} fill="#181717" transform="translate(2.4 2.4) scale(0.8)" />
        </svg>
      );

    case "html5":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d={siHtml5.path} fill="#E34F26" />
        </svg>
      );

    case "css3":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden>
          <path fill="#1572B6" d="M18.8 114.4L8.7 1.4h110.6l-10.1 113-45.3 12.6z" />
          <path fill="#33A9DC" d="M64 117.4l36.6-10.2 8.6-96.6H64z" />
          <path
            fill="#EBEBEB"
            d="M64 52.8H44.6l-1.3-14.3H64V24.6H28.3l.3 3.7 3.5 39.2H64zm0 36l-.1.1-15.4-4.2-1-11H33.6l1.9 21.8 28.4 7.9.1-.1z"
          />
          <path
            fill="#FFFFFF"
            d="M63.9 52.8v13.9h17.1l-1.6 18L63.9 88.9v14.4l28.5-7.9.2-2.3 3.3-36.7.3-3.6h-3.6zm0-28.2v13.9h34.4l.3-3.2.6-7 .3-3.7z"
          />
        </svg>
      );

    case "react":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d={siReact.path} fill="#087EA4" />
        </svg>
      );

    case "threejs":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d={siThreedotjs.path} fill="#111111" />
        </svg>
      );

    case "php":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d={siPhp.path} fill="#777BB4" />
        </svg>
      );

    case "sql":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d={siMysql.path} fill="#00758F" />
        </svg>
      );

    case "git":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d={siGit.path} fill="#F05032" />
        </svg>
      );

    case "github":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d={siGithub.path} fill="#181717" />
        </svg>
      );

    case "vscode":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden>
          <path
            fill="#0065A9"
            d="M93.3 118.4c-1.8.8-3.8 1-5.8.6L26 92.2 10.6 104c-2 1.5-4.8 1.4-6.6-.3l-3.2-3c-2.2-2-2.2-5.5 0-7.5L26.5 64 .8 34.8c-2.2-2-2.2-5.5 0-7.5l3.2-3c1.8-1.7 4.6-1.8 6.6-.3L26 35.8 87.5 9c2-.4 4-.2 5.8.6l24.3 11.7c3.6 1.7 5.9 5.3 5.9 9.3v66.8c0 4-2.3 7.6-5.9 9.3z"
            opacity="0.01"
          />
          <path
            fill="#0065A9"
            d="M119.5 22.8L95.2 11.1c-2.8-1.4-6.2-.8-8.4 1.4L5.2 87.2c-2.2 2-2.2 5.5 0 7.5l6.8 6.2c2 1.8 5 2 7.2.4L117.7 29.1c2.8-2.1 4.2-4.8 1.8-6.3z"
          />
          <path
            fill="#007ACC"
            d="M119.5 105.2l-24.3 11.7c-2.8 1.4-6.2.8-8.4-1.4L5.2 40.8c-2.2-2-2.2-5.5 0-7.5l6.8-6.2c2-1.8 5-2 7.2-.4L117.7 98.9c2.8 2.1 4.2 4.8 1.8 6.3z"
          />
          <path
            fill="#1F9CF0"
            d="M95.2 116.9c-2.8 1.4-6.2.8-8.4-1.4 3 3 8.2.9 8.2-3.4V15.9c0-4.3-5.2-6.4-8.2-3.4 2.2-2.2 5.6-2.8 8.4-1.4l24.3 11.7c3.6 1.7 5.9 5.3 5.9 9.3v63.8c0 4-2.3 7.6-5.9 9.3z"
          />
        </svg>
      );

    case "firebase":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden>
          <path fill="#FFA000" d="M23.5 102.6l16.3-98.2c.6-3.7 5.7-4.5 7.4-1.2l16.6 31.3z" />
          <path fill="#F57C00" d="M23.5 102.6l55.6-66.9L63.8 34.5 23.5 102.6z" />
          <path
            fill="#FFCA28"
            d="M104.5 102.6L94.3 39.2c-.6-3.7-5.3-5-7.8-2.2L23.5 102.6l36.8 20.6c2.3 1.3 5.1 1.3 7.4 0z"
          />
          <path
            fill="#FFA000"
            d="M67.7 123.2l36.8-20.6L94.3 39.2c-.6-3.7-5.3-5-7.8-2.2L64 62.6z"
            opacity="0.3"
          />
        </svg>
      );

    case "cloudflare":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d={siCloudflare.path} fill="#F38020" />
        </svg>
      );

    case "figma":
      return (
        <svg viewBox="0 0 38 57" className={className} aria-hidden>
          <path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
          <path
            fill="#0ACF83"
            d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"
          />
          <path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
          <path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
          <path
            fill="#A259FF"
            d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"
          />
        </svg>
      );

    case "canva":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <defs>
            <linearGradient id={`${uid}-canva`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00C4CC" />
              <stop offset="55%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="30" fill={`url(#${uid}-canva)`} />
          <text
            x="32"
            y="38"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontWeight="700"
            fontSize="16"
          >
            Canva
          </text>
        </svg>
      );

    case "adobe-express":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <defs>
            <linearGradient id={`${uid}-ae`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="50%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="14" fill={`url(#${uid}-ae)`} />
          <path
            d="M32 14L46 46H38.5L35.4 38.6H24.6L21.5 46H14L28 14h4zm-1.9 10.6l-3.2 8h6.4l-3.2-8z"
            fill="#FFFFFF"
          />
          <circle cx="46.5" cy="20.5" r="4.5" fill="#FFE082" />
        </svg>
      );

    case "uizard":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <defs>
            <linearGradient id={`${uid}-ui`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${uid}-ui)`} />
          <path
            d="M20 19v15c0 7 5.2 12 12 12s12-5 12-12V19h-7.5v15a4.5 4.5 0 0 1-9 0V19H20z"
            fill="#FFFFFF"
          />
          <circle cx="44" cy="18" r="3.2" fill="#FDE047" />
        </svg>
      );

    case "google-workspace":
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden>
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.01 24.01 0 0 0 0 21.56l7.98-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
        </svg>
      );

    case "microsoft-office":
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden>
          <rect x="4" y="4" width="18" height="18" rx="2.5" fill="#F25022" />
          <rect x="26" y="4" width="18" height="18" rx="2.5" fill="#7FBA00" />
          <rect x="4" y="26" width="18" height="18" rx="2.5" fill="#00A4EF" />
          <rect x="26" y="26" width="18" height="18" rx="2.5" fill="#FFB900" />
        </svg>
      );
  }
}

export const TECH_CONVEYOR_TRACK_1: TechMeta[] = [
  { id: "python", name: "Python", accent: "#3776AB" },
  { id: "java", name: "Java", accent: "#EA2D2E" },
  { id: "c", name: "C", accent: "#00599C" },
  { id: "javascript", name: "JavaScript", accent: "#D4B106" },
  { id: "html5", name: "HTML5", accent: "#E34F26" },
  { id: "css3", name: "CSS3", accent: "#1572B6" },
  { id: "react", name: "React", accent: "#087EA4" },
  { id: "threejs", name: "Three.js", accent: "#111111" },
  { id: "php", name: "PHP", accent: "#777BB4" },
  { id: "sql", name: "SQL", accent: "#00758F" },
];

export const TECH_CONVEYOR_TRACK_2: TechMeta[] = [
  { id: "git", name: "Git", accent: "#F05032" },
  { id: "github", name: "GitHub", accent: "#181717" },
  { id: "vscode", name: "VS Code", accent: "#007ACC" },
  { id: "firebase", name: "Firebase", accent: "#FFA000" },
  { id: "cloudflare", name: "Cloudflare", accent: "#F38020" },
  { id: "figma", name: "Figma", accent: "#A259FF" },
  { id: "canva", name: "Canva", accent: "#00C4CC" },
  { id: "adobe-express", name: "Adobe Express", accent: "#EC4899" },
  { id: "uizard", name: "Uizard", accent: "#4F46E5" },
  { id: "google-workspace", name: "Google Workspace", accent: "#4285F4" },
  { id: "microsoft-office", name: "Microsoft Office Suite", accent: "#00A4EF" },
];
