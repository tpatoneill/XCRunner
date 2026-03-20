import { NavLink, Outlet } from 'react-router-dom';
import useAuthStore from '../../../../shared/store/useAuthStore';
import { colors } from '../../theme';

const NAV_ITEMS = [
  { to: '/calendar', label: 'Calendar', icon: CalendarIcon },
  { to: '/library',  label: 'Library',  icon: LibraryIcon },
  { to: '/team',     label: 'Team',     icon: TeamIcon },
  { to: '/chat',     label: 'Chat',     icon: ChatIcon },
];

export default function AppShell() {
  const currentProfile = useAuthStore((s) => s.currentProfile);
  const team = useAuthStore((s) => s.team);
  const logout = useAuthStore((s) => s.logout);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: colors.pageBg }}>
      {/* Sidebar */}
      <aside style={sidebarStyle}>
        {/* Team + avatar header */}
        <div style={headerStyle}>
          <div style={avatarStyle}>
            {currentProfile?.display_name?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: 14, color: colors.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {team?.name ?? 'XCRunner'}
            </div>
            <div style={{ fontSize: 12, color: colors.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentProfile?.display_name}
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: '8px 0' }}>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                ...navLinkStyle,
                background: isActive ? colors.accentLight : 'transparent',
                color: isActive ? colors.accent : colors.text,
                fontWeight: isActive ? 600 : 400,
              })}
            >
              <Icon active={false} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom pill */}
        <div style={bottomPillStyle}>
          <span style={{ fontSize: 12, color: colors.textMuted, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentProfile?.display_name}
          </span>
          <button onClick={logout} style={logoutBtnStyle}>
            Log out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <Outlet />
      </main>
    </div>
  );
}

/* ── Styles ─────────────────────────────────────────── */

const sidebarStyle = {
  width: 220,
  minWidth: 220,
  background: colors.surface,
  borderRight: `1px solid ${colors.border}`,
  display: 'flex',
  flexDirection: 'column',
};

const headerStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '16px 14px 12px',
  borderBottom: `1px solid ${colors.border}`,
};

const avatarStyle = {
  width: 32,
  height: 32,
  borderRadius: '50%',
  background: colors.accent,
  color: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 700,
  fontSize: 14,
  flexShrink: 0,
};

const navLinkStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '8px 14px',
  margin: '2px 8px',
  borderRadius: 6,
  fontSize: 14,
  textDecoration: 'none',
  transition: 'background 0.15s',
};

const bottomPillStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  margin: '8px 10px 12px',
  padding: '8px 10px',
  background: colors.surfaceAlt,
  borderRadius: 8,
};

const logoutBtnStyle = {
  background: 'none',
  border: 'none',
  color: colors.danger,
  fontSize: 12,
  fontWeight: 600,
  cursor: 'pointer',
  padding: '2px 4px',
  flexShrink: 0,
};

/* ── Simple SVG Icons (16x16) ───────────────────────── */

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="12" height="11" rx="1.5" />
      <line x1="2" y1="6.5" x2="14" y2="6.5" />
      <line x1="5.5" y1="1.5" x2="5.5" y2="4" />
      <line x1="10.5" y1="1.5" x2="10.5" y2="4" />
    </svg>
  );
}

function LibraryIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="12" height="12" rx="1.5" />
      <line x1="5" y1="5" x2="11" y2="5" />
      <line x1="5" y1="8" x2="11" y2="8" />
      <line x1="5" y1="11" x2="9" y2="11" />
    </svg>
  );
}

function TeamIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="5" r="2.5" />
      <path d="M2 13.5c0-2.5 1.8-4 4-4s4 1.5 4 4" />
      <circle cx="11.5" cy="5.5" r="1.8" />
      <path d="M11.5 9.5c1.5 0 3 1 3 3" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3h10a1 1 0 011 1v6a1 1 0 01-1 1H6l-3 2.5V4a1 1 0 011-1z" />
    </svg>
  );
}
