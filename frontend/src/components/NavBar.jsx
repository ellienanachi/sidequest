// NavBar: the green bar on every page, with links to each page and the user switcher.
// Admin links only show when the current user is an admin.
// STUDENT_LINKS[0] must stay the Quest Board.
import UserSwitcher from './UserSwitcher.jsx'

const STUDENT_LINKS = [
  { href: '#/', label: 'Quest Board', page: 'board' },
  { href: '#/my-quests', label: 'My Quests', page: 'my-quests' },
  { href: '#/messages', label: 'Messages', page: 'messages' },
  { href: '#/profile', label: 'My Profile', page: 'profile' },
]

const ADMIN_LINKS = [
  { href: '#/admin/quests', label: 'Approvals', page: 'admin-quests' },
  { href: '#/admin/reports', label: 'Reports', page: 'admin-reports' },
  { href: '#/admin/users', label: 'Users', page: 'admin-users' },
  { href: '#/admin/verifications', label: 'Student IDs', page: 'admin-verifications' },
]

function NavLink({ link, isActive }) {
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
    </a>
  )
}

function NavBar({ users, me, activePage }) {
  // Admins don't take quests or chat, so they get the admin pages instead of
  // Messages and My Profile. Everyone keeps the Quest Board.
  const isAdmin = me && me.role === 'ADMIN'
  let links = isAdmin ? [STUDENT_LINKS[0], ...ADMIN_LINKS] : STUDENT_LINKS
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

        <nav className="flex flex-1 flex-wrap items-center gap-1">
          {links.map((link) => (
            <NavLink key={link.page} link={link} isActive={link.page === activePage} />
          ))}
        </nav>

        {users.length > 0 && <UserSwitcher users={users} />}
      </div>
    </header>
  )
}

export default NavBar
