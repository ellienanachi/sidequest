import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from './currentUser.js'
import { getJson } from './utils/api.js'
import NavBar from './components/NavBar.jsx'
import QuestBoard from './pages/QuestBoard.jsx'
import QuestDetails from './pages/QuestDetails.jsx'
import MyQuests from './pages/MyQuests.jsx'
import Messages from './pages/Messages.jsx'
import Profile from './pages/Profile.jsx'
import VerifyStudent from './pages/VerifyStudent.jsx'
import AdminOnly from './components/admin/AdminOnly.jsx'
import AdminReports from './pages/AdminReports.jsx'
import AdminQuestApproval from './pages/AdminQuestApproval.jsx'
import AdminUsers from './pages/AdminUsers.jsx'
import AdminVerifications from './pages/AdminVerifications.jsx'

// Splits the part of the address after # into pieces:
// "#/quests/4" -> parts ["quests", "4"], "#/messages?quest=9" -> parts ["messages"], quest=9
function readRoute(hash) {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?')
  return {
    parts: path.split('/').filter(Boolean),
    query: new URLSearchParams(query),
  }
}

// Turns "9" into 9, and a missing or broken number into null.
function toId(text) {
  const id = Number(text)
  return Number.isInteger(id) && id > 0 ? id : null
}

// Which page to show for the address. activePage highlights the link in the top bar.
function pickPage({ parts, query }, me) {
  const [first, second] = parts

  switch (first) {
    case 'quests': {
      const questId = toId(second)
      if (!questId) break
      return { page: <QuestDetails key={questId} questId={questId} />, activePage: 'board' }
    }
    case 'my-quests':
      return { page: <MyQuests me={me} />, activePage: 'my-quests' }
    case 'messages': {
      // key: a new #/messages?quest=… address starts the page fresh with that chat open.
      const questId = toId(query.get('quest'))
      return {
        page: <Messages key={questId || 'none'} initialQuestId={questId} />,
        activePage: 'messages',
      }
    }
    case 'profile': {
      // #/profile is your own profile, #/profile/3 is Carlo's.
      const userId = toId(second) || CURRENT_USER_ID
      return {
        page: <Profile key={userId} userId={userId} />,
        activePage: userId === CURRENT_USER_ID ? 'profile' : '',
      }
    }
    case 'verify':
      return { page: <VerifyStudent me={me} />, activePage: 'verify' }
    case 'admin': {
      const adminPages = {
        quests: <AdminQuestApproval />,
        reports: <AdminReports />,
        users: <AdminUsers />,
        verifications: <AdminVerifications />,
      }
      const page = adminPages[second]
      if (!page) break
      return { page: <AdminOnly me={me}>{page}</AdminOnly>, activePage: 'admin-' + second }
    }
  }
  // Anything else, like #/ or a mistyped address, shows the Quest Board.
  return { page: <QuestBoard />, activePage: 'board' }
}

// The root component. It loads the sample users for the "Viewing as" menu,
// then picks the page from the address, e.g. http://localhost:5173/#/messages.
function App() {
  const [hash, setHash] = useState(window.location.hash)
  const [users, setUsers] = useState([])

  useEffect(() => {
    function handleHashChange() {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => {
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  useEffect(() => {
    let ignore = false

    async function loadUsers() {
      try {
        const data = await getJson('/users')
        if (!ignore) setUsers(data)
      } catch {
        // The pages show their own error if the server is down.
      }
    }

    loadUsers()
    return () => {
      ignore = true
    }
  }, [])

  const me = users.find((user) => user.id === CURRENT_USER_ID)
  const { page, activePage } = pickPage(readRoute(hash), me)

  return (
    <div className="min-h-screen bg-[#f4efe6] text-[#1f2a24]">
      <NavBar users={users} me={me} activePage={activePage} />
      {page}
    </div>
  )
}

export default App
