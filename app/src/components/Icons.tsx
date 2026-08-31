import type { SVGProps } from 'react';

/**
 * One hidden <svg> of <symbol> definitions, rendered once per page in the root
 * layout. Every <Icon> then references a symbol by id, so the markup stays
 * small no matter how many icons a page uses.
 */
export function IconSprite() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" style={{ display: 'none' }} aria-hidden="true">
      {/* --- Ornament & motif --- */}
      <symbol id="i-play" viewBox="0 0 48 48">
        <path d="M17 12l19 12-19 12V12Z" fill="currentColor" />
      </symbol>
      <symbol id="i-pause" viewBox="0 0 48 48">
        <g fill="currentColor"><rect x="15" y="12" width="6" height="24" rx="1.5" /><rect x="27" y="12" width="6" height="24" rx="1.5" /></g>
      </symbol>
      <symbol id="i-image" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
          <rect x="5" y="9" width="38" height="30" rx="3" />
          <circle cx="16" cy="19" r="3.4" />
          <path d="M5 32l10-9 8 7 7-6 13 11" />
        </g>
      </symbol>
      <symbol id="i-globe2" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.3">
          <circle cx="24" cy="24" r="18" />
          <ellipse cx="24" cy="24" rx="7.5" ry="18" />
          <path d="M6.6 18h34.8M6.6 30h34.8" />
        </g>
      </symbol>
      <symbol id="i-card" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
          <rect x="4" y="11" width="40" height="26" rx="3" />
          <path d="M4 19h40" />
          <path d="M10 29h8" strokeLinecap="round" />
        </g>
      </symbol>
      <symbol id="i-lotus" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
          <path d="M24 38C12 38 4 32 2 24c10-2 19 5 22 14Z" />
          <path d="M24 38c12 0 20-6 22-14-10-2-19 5-22 14Z" />
          <path d="M24 38C14 32 10 24 10 14c9 4 14 13 14 24Z" />
          <path d="M24 38c10-6 14-14 14-24-9 4-14 13-14 24Z" />
          <path d="M24 38c-6-10-6-20 0-30 6 10 6 20 0 30Z" />
        </g>
      </symbol>
      <symbol id="i-peacock" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
          <path d="M24 46V25" />
          <ellipse cx="24" cy="16" rx="9.5" ry="12.5" />
          <ellipse cx="24" cy="15" rx="5" ry="6.5" />
          <circle cx="24" cy="15" r="2.1" fill="currentColor" stroke="none" />
          <path d="M14 22l-6 5M34 22l6 5M16 8l-4-4M32 8l4-4M24 2v2" />
        </g>
      </symbol>
      <symbol id="i-diya" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 31c1.5 6 8.5 10 17 10s15.5-4 17-10Z" />
          <path d="M4 31h40" />
        </g>
      </symbol>
      <symbol id="i-diya-lit" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 5c3.5 6.5 6.5 9.5 6.5 13.5a6.5 6.5 0 0 1-13 0C17.5 14.5 20.5 11.5 24 5Z" />
          <path d="M7 31c1.5 6 8.5 10 17 10s15.5-4 17-10Z" />
          <path d="M4 31h40" />
        </g>
      </symbol>
      <symbol id="i-elephant" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 38V25a13 13 0 0 1 13-13h6a13 13 0 0 1 13 13v13" />
          <path d="M8 38h5v-6M35 38h5v-6M21 38h6" />
          <path d="M34 24c3 2 5 6 5 10s-2 6-5 5-3-5-1-7" />
          <circle cx="18" cy="22" r="1.5" fill="currentColor" stroke="none" />
        </g>
      </symbol>
      <symbol id="i-rings" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="18" cy="28" r="11" />
          <circle cx="30" cy="28" r="11" />
          <path d="M24 10l3 5h-6l3-5Z" strokeLinejoin="round" />
        </g>
      </symbol>
      <symbol id="i-orn" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
          <path d="M24 8c5 8 9 12 9 16s-4 8-9 16c-5-8-9-12-9-16s4-8 9-16Z" />
          <circle cx="24" cy="24" r="3.2" />
        </g>
      </symbol>
      <symbol id="i-moon" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M30 6a18 18 0 1 0 12 30A20 20 0 0 1 30 6Z" />
          <path d="M36 12l1.6 4.4L42 18l-4.4 1.6L36 24l-1.6-4.4L30 18l4.4-1.6Z" />
        </g>
      </symbol>
      <symbol id="i-bell" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 6a4 4 0 0 1 4 4c6 2 9 7 9 14v6l4 6H11l4-6v-6c0-7 3-12 9-14a4 4 0 0 1 4-4Z" />
          <path d="M20 42a4 4 0 0 0 8 0" />
        </g>
      </symbol>
      <symbol id="i-book" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H11v17H5.5A2.5 2.5 0 0 0 3 22.5Z" />
          <path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H13v17h5.5a2.5 2.5 0 0 1 2.5 2.5Z" />
        </g>
      </symbol>
      <symbol id="i-mandala" viewBox="0 0 200 200">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <circle cx="100" cy="100" r="97" />
          <circle cx="100" cy="100" r="90" strokeDasharray="2 7" />
          <circle cx="100" cy="100" r="72" />
          <circle cx="100" cy="100" r="54" strokeDasharray="5 6" />
          <circle cx="100" cy="100" r="32" />
          <circle cx="100" cy="100" r="15" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <ellipse key={deg} cx="100" cy="48" rx="12" ry="32" transform={`rotate(${deg} 100 100)`} />
          ))}
        </g>
      </symbol>

      {/* --- Ceremony --- */}
      <symbol id="i-leaf" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20c0-8 5-14 16-15 1 11-5 16-13 16H4Z" />
          <path d="M4 20C8 15 12 12 17 10" />
        </g>
      </symbol>
      <symbol id="i-sun" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="4.6" />
          <path d="M12 1.6v2.6M12 19.8v2.6M22.4 12h-2.6M4.2 12H1.6M19.4 4.6l-1.9 1.9M6.5 17.5l-1.9 1.9M19.4 19.4l-1.9-1.9M6.5 6.5 4.6 4.6" />
        </g>
      </symbol>
      <symbol id="i-music" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M9 18V5.5l11-2V16" />
          <circle cx="6.4" cy="18" r="2.6" />
          <circle cx="17.4" cy="16" r="2.6" />
        </g>
      </symbol>
      <symbol id="i-glass" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2h12l-1.4 8.2A4.7 4.7 0 0 1 12 14a4.7 4.7 0 0 1-4.6-3.8Z" />
          <path d="M12 14v6M8.4 20h7.2" />
        </g>
      </symbol>

      {/* --- Utility --- */}
      <symbol id="i-map" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M12 22s7.5-6.4 7.5-12A7.5 7.5 0 0 0 4.5 10c0 5.6 7.5 12 7.5 12Z" />
          <circle cx="12" cy="9.8" r="2.8" />
        </g>
      </symbol>
      <symbol id="i-camera" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.8l1.3-2h6.8l1.3 2h1.8A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5Z" />
          <circle cx="12" cy="13" r="3.6" />
        </g>
      </symbol>
      <symbol id="i-dress" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.5a2 2 0 0 0-.6 3.9V8" />
          <path d="M12 8 3 15.4c-.9.7-.4 2.1.8 2.1h16.4c1.2 0 1.7-1.4.8-2.1L12 8Z" />
        </g>
      </symbol>
      <symbol id="i-bed" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 19v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8M2 15h20M2 19v2M22 19v2" />
          <path d="M6.5 9V7a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 17.5 7v2" />
        </g>
      </symbol>
      <symbol id="i-hash" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M9.5 3 7.5 21M16.5 3l-2 18M3.5 8.5h17M2.8 15.5h17" />
        </g>
      </symbol>
      <symbol id="i-clock" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5.4l3.4 2" />
        </g>
      </symbol>
      <symbol id="i-calendar" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <rect x="3" y="5" width="18" height="16" rx="2.5" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </g>
      </symbol>
      <symbol id="i-globe" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.7 3.9 6 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-6-3.9-9S9.4 5.7 12 3Z" />
        </g>
      </symbol>
      <symbol id="i-rsvp" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
          <path d="M3 7.5l9 5.5 9-5.5" />
        </g>
      </symbol>
      <symbol id="i-check" viewBox="0 0 24 24">
        <path d="M4 12.5l5.5 5.5L20 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </symbol>
      <symbol id="i-star" viewBox="0 0 24 24">
        <path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.6 6.1 20.7l1.2-6.6L2.5 9.5l6.6-.9L12 2.5Z" fill="currentColor" />
      </symbol>
      <symbol id="i-back" viewBox="0 0 24 24">
        <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </symbol>
      <symbol id="i-plus" viewBox="0 0 24 24">
        <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </symbol>
      <symbol id="i-edit" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M4 20h4L20 8l-4-4L4 16Z" />
          <path d="M14 6l4 4" />
        </g>
      </symbol>
      <symbol id="i-trash" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v6M14 11v6" />
        </g>
      </symbol>
      <symbol id="i-eye" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </g>
      </symbol>
      <symbol id="i-users" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <circle cx="9" cy="8" r="3.4" />
          <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
          <path d="M16 5.2a3.4 3.4 0 0 1 0 5.6M17.5 14.4c2.4.6 4 2.5 4 5.6" />
        </g>
      </symbol>
      <symbol id="i-chart" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M3 21h18M6 21V10M11 21V4M16 21v-7" />
        </g>
      </symbol>
      <symbol id="i-grid" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
        </g>
      </symbol>
      <symbol id="i-logout" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14" />
          <path d="M9 8l-4 4 4 4M5 12h10" />
        </g>
      </symbol>
      <symbol id="i-download" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v12M7.5 10.5 12 15l4.5-4.5M4 20h16" />
        </g>
      </symbol>
      <symbol id="i-copy" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M15 5.5A2.5 2.5 0 0 0 12.5 3h-7A2.5 2.5 0 0 0 3 5.5v7A2.5 2.5 0 0 0 5.5 15" />
        </g>
      </symbol>
      <symbol id="i-settings" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3.2" />
          <path d="M19.4 14.5a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1v.3a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-2.8-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.1-2.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 2.8 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7h.3a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.5 1Z" />
        </g>
      </symbol>
      <symbol id="i-menu" viewBox="0 0 24 24">
        <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </symbol>
      <symbol id="i-phone" viewBox="0 0 24 24">
        <path d="M6.6 3h-2A1.6 1.6 0 0 0 3 4.7C3 13.1 10.9 21 19.3 21a1.6 1.6 0 0 0 1.7-1.6v-2a1.3 1.3 0 0 0-1-1.3l-3-.7a1.3 1.3 0 0 0-1.3.5l-1 1.3a14 14 0 0 1-6-6l1.3-1a1.3 1.3 0 0 0 .5-1.3l-.7-3A1.3 1.3 0 0 0 6.6 3Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </symbol>
      <symbol id="i-mail" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
          <path d="M3 7l9 6 9-6" />
        </g>
      </symbol>
      <symbol id="i-whatsapp" viewBox="0 0 24 24">
        <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm5.6 14.1c-.2.7-1.3 1.3-1.9 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5-4.5-.2-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.2-.3.5-.4.7-.4h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2 1.3 2.3 1.4.3.1.4.1.6-.1l.9-1c.2-.2.4-.2.6-.1l2 .9c.2.1.4.2.4.3.1.1.1.6-.1 1.1Z" fill="currentColor" />
      </symbol>
      <symbol id="i-instagram" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
        </g>
      </symbol>
      <symbol id="i-facebook" viewBox="0 0 24 24">
        <path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.2-.1-2.3-.1-2.4 0-4 1.4-4 4.1v1.9H8V12h2.7v9h3.1v-9h2.7l.4-3.5H14Z" fill="currentColor" />
      </symbol>
      <symbol id="i-youtube" viewBox="0 0 24 24">
        <path d="M22.5 7.6a2.8 2.8 0 0 0-2-2C18.8 5.2 12 5.2 12 5.2s-6.8 0-8.5.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1.2 12a29 29 0 0 0 .4 4.4 2.8 2.8 0 0 0 2 2c1.7.4 8.5.4 8.5.4s6.8 0 8.5-.4a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .4-4.4 29 29 0 0 0-.5-4.4ZM9.8 15.2V8.8L15.4 12l-5.6 3.2Z" fill="currentColor" />
      </symbol>
    </svg>
  );
}

interface IconProps extends SVGProps<SVGSVGElement> {
  /** Symbol id, e.g. "i-lotus". */
  name: string;
}

export function Icon({ name, ...rest }: IconProps) {
  return (
    <svg aria-hidden="true" {...rest}>
      <use href={`#${name}`} />
    </svg>
  );
}
