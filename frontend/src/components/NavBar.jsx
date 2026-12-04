// NavBar: the green bar on every page, with links to each page and the user switcher.
// Admin links only show when the current user is an admin.
import UserSwitcher from './UserSwitcher.jsx'

const STUDENT_LINKS = [
  { href: '#/', label: 'Quest Board', page: 'board' },
  { href: '#/messages', label: 'Messages', page: 'messages' },
  { href: '#/profile', label: 'My Profile', page: 'profile' },
]

const ADMIN_LINKS = [
  { href: '#/admin/quests', label: 'Pending Quests', page: 'admin-quests' },
  { href: '#/admin/reports', label: 'Reports', page: 'admin-reports' },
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
  const isAdmin = me && me.role === 'ADMIN'

  return (
    <header className="bg-[#1f3a30] px-6 py-4 text-[#f4efe6] md:px-10">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-6 gap-y-3">
        <a href="#/" className="font-display text-2xl font-black tracking-wide">
          SIDEQUEST/S
        </a>

        <nav className="flex flex-1 flex-wrap items-center gap-1">
          {STUDENT_LINKS.map((link) => (
            <NavLink key={link.page} link={link} isActive={link.page === activePage} />
          ))}
          {isAdmin && ADMIN_LINKS.length > 0 && (
            <>
              <span className="mx-2 h-5 w-px bg-[#f4efe6]/30" />
              {ADMIN_LINKS.map((link) => (
                <NavLink key={link.page} link={link} isActive={link.page === activePage} />
              ))}
            </>
          )}
        </nav>

        {users.length > 0 && <UserSwitcher users={users} />}
      </div>
    </header>
  )
}

export default NavBar
