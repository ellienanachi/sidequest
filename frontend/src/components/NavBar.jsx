// NavBar: the green bar on every page, with links to each page, your alerts and Log out.
// Admins see the admin pages instead of the student ones.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID, logOut } from '../currentUser.js'
import { getJson } from '../utils/api.js'

const BOARD_LINK = { href: '#/', label: 'Quest Board', page: 'board' }

const STUDENT_LINKS = [
  BOARD_LINK,
  { href: '#/post', label: 'Post a Quest', page: 'post' },
  { href: '#/my-quests', label: 'My Quests', page: 'my-quests' },
  { href: '#/saved', label: 'Saved', page: 'saved' },
  { href: '#/messages', label: 'Messages', page: 'messages' },
  { href: '#/profile', label: 'My Profile', page: 'profile' },
]

const ADMIN_LINKS = [
  BOARD_LINK,
  { href: '#/admin/quests', label: 'Approvals', page: 'admin-quests' },
  { href: '#/admin/reports', label: 'Reports', page: 'admin-reports' },
  { href: '#/admin/users', label: 'Users', page: 'admin-users' },
  { href: '#/admin/verifications', label: 'Student IDs', page: 'admin-verifications' },
]

function NavLink({ link, isActive, badge }) {
  return (
    <a
      href={link.href}
      className={
        isActive
          ? 'rounded-full bg-[#c8b48a] px-3 py-1.5 text-sm font-semibold text-[#1f3a30]'
          : 'rounded-full px-3 py-1.5 text-sm font-semibold text-[#f4efe6] hover:bg-[#f4efe6]/10'
      }
    >
      {link.label}
      {badge > 0 && (
        <span className="ml-1.5 rounded-full bg-[#b83f45] px-1.5 py-0.5 text-xs text-white">{badge}</span>
      )}
    </a>
  )
}

function NavBar({ me, activePage }) {
  const [unread, setUnread] = useState(0)

  // The unread alert count, again on every page change (opening Alerts marks them read).
  useEffect(() => {
    if (!CURRENT_USER_ID) return
    let ignore = false

    async function loadUnread() {
      try {
        const alerts = await getJson('/notifications?userId=' + CURRENT_USER_ID)
        if (!ignore) setUnread(alerts.filter((alert) => !alert.read).length)
      } catch {
        // No badge if it can't load; the Alerts page shows the error.
      }
    }

    loadUnread()
    return () => {
      ignore = true
    }
  }, [activePage])

  const isAdmin = me && me.role === 'ADMIN'
  let links = isAdmin ? ADMIN_LINKS : STUDENT_LINKS
  // A new account still waiting for its student ID check gets a shortcut to it.
  if (me && me.status === 'PENDING') {
    links = [...links, { href: '#/verify', label: 'Verify my ID', page: 'verify' }]
  }

  return (
    <header className="bg-[#1f3a30] px-6 py-4 text-[#f4efe6] md:px-10">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-6 gap-y-3">
        <a href="#/" className="font-display text-2xl font-black tracking-wide">
          SIDEQUEST/S
        </a>

        {me && (
          <nav className="flex flex-1 flex-wrap items-center gap-1">
            {links.map((link) => (
              <NavLink key={link.page} link={link} isActive={link.page === activePage} />
            ))}
            <NavLink
              link={{ href: '#/alerts', label: 'Alerts', page: 'alerts' }}
              isActive={activePage === 'alerts'}
              badge={unread}
            />
          </nav>
        )}

        {me && (
          <div className="flex items-center gap-3 text-sm">
            {!isAdmin && (
              <span title="Energy" className="font-semibold text-[#c8b48a]">
                ⚡ {me.energy}/{me.maxEnergy}
              </span>
            )}
            <span className="opacity-80">{me.fullName.split(' ')[0]}</span>
            <button
              type="button"
              onClick={logOut}
              className="rounded-full border border-[#c8b48a] px-3 py-1 font-semibold hover:bg-[#f4efe6]/10"
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

export default NavBar
