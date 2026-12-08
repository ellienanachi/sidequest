import { useEffect, useState } from 'react'
import { CURRENT_USER, CURRENT_USER_ID, saveUser } from './currentUser.js'
import { getPublicProfile } from './utils/lookups.js'
import NavBar from './components/NavBar.jsx'
import Login from './pages/Login.jsx'
import SignUp from './pages/SignUp.jsx'
import QuestBoard from './pages/QuestBoard.jsx'
import QuestDetails from './pages/QuestDetails.jsx'
import PostQuest from './pages/PostQuest.jsx'
import MyQuests from './pages/MyQuests.jsx'
import SavedQuests from './pages/SavedQuests.jsx'
import Notifications from './pages/Notifications.jsx'
import Messages from './pages/Messages.jsx'
import Profile from './pages/Profile.jsx'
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
function pickPage({ parts, query }, me, onMeChange) {
  const [first, second] = parts

  switch (first) {
    case 'quests': {
      const questId = toId(second)
      if (!questId) break
      return { page: <QuestDetails key={questId} questId={questId} me={me} onMeChange={onMeChange} />, activePage: 'board' }
    }
    case 'post': {
      // #/post is a new quest, #/post?edit=4 edits quest 4.
      const editId = toId(query.get('edit'))
      return {
        page: <PostQuest key={query.toString()} me={me} editId={editId} onMeChange={onMeChange} />,
        activePage: 'post',
      }
    }
    case 'my-quests':
      return { page: <MyQuests me={me} />, activePage: 'my-quests' }
    case 'saved':
      return { page: <SavedQuests />, activePage: 'saved' }
    case 'alerts':
      return { page: <Notifications />, activePage: 'alerts' }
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
  return { page: <QuestBoard me={me} />, activePage: 'board' }
}

// The root component. Without a login it shows the login or sign-up page.
// With one, "me" is the account from the login answer (kept in the browser, see currentUser.js),
// and the page comes from the address, e.g. http://localhost:5173/#/messages.
function App() {
  const [hash, setHash] = useState(window.location.hash)
  const [me, setMe] = useState(CURRENT_USER)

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

  // The account status again on every page change, so a suspension shows up without logging out.
  // There's no "GET my account" endpoint, so it comes from the public profile.
  useEffect(() => {
    if (!CURRENT_USER_ID) return
    let ignore = false

    async function loadStatus() {
      try {
        const profile = await getPublicProfile(CURRENT_USER_ID, true)
        if (!ignore) setMe((old) => (old.status === profile.accountStatus ? old : { ...old, status: profile.accountStatus }))
      } catch {
        // The pages show their own error (e.g. the server is down).
      }
    }

    loadStatus()
    return () => {
      ignore = true
    }
  }, [hash])

  // A page changed the account (e.g. energy after posting): keep it for the next page load too.
  function handleMeChange(next) {
    saveUser(next)
    setMe(next)
  }

  const route = readRoute(hash)

  if (!CURRENT_USER_ID) {
    return (
      <div className="min-h-screen bg-[#f4efe6] text-[#1f2a24]">
        <NavBar me={null} activePage="" />
        {route.parts[0] === 'signup' ? <SignUp /> : <Login />}
      </div>
    )
  }

  const { page, activePage } = pickPage(route, me, handleMeChange)

  return (
    <div className="min-h-screen bg-[#f4efe6] text-[#1f2a24]">
      <NavBar me={me} activePage={activePage} />
      {page}
    </div>
  )
}

export default App
