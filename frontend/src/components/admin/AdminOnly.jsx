// AdminOnly: wraps the admin pages. Students see a short note instead of the page.
function AdminOnly({ me, children }) {
  if (!me) {
    return <p className="p-10 text-center text-[#7f8b6a]">Checking who you are...</p>
  }
  if (me.role !== 'ADMIN') {
    return (
      <p className="mx-auto mt-10 max-w-md rounded-2xl bg-[#fbf8f2] p-6 text-center text-[#6d7660]">
        This page is for admins only. Pick <strong>SideQuest Admin</strong> in “Viewing as” at the
        top to try it.
      </p>
    )
  }
  return children
}

export default AdminOnly
