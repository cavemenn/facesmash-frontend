import { useEffect, useState } from 'react'
import { useAuth } from '../context/login'
import { ENDPOINTS } from '../App'

export default function Friends() {
  const { apiFetch, user, userLoading } = useAuth()
  const [users, setUsers] = useState([])
  const [friendIds, setFriendIds] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [adminAction, setAdminAction] = useState(null)

  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    if (userLoading) return

    if (!user) {
      setLoading(false)
      return
    }

    async function loadUsersAndFriends(){
      setLoading(true)
      setError('')

      try{
        const[usersData, friendsData] = await Promise.all([
          apiFetch(ENDPOINTS.users),
          apiFetch(ENDPOINTS.friends),
        ])

        setUsers(usersData.users || [])
        setFriendIds(
          (friendsData.friends || []).map((friend)=>friend.id)
        )
      } catch(err){
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadUsersAndFriends()
  }, [userLoading,user])

  async function addFriend(userId) {
    setError('')
    setAdding(userId)

    try {
      await apiFetch(ENDPOINTS.friends, {
        method: 'POST',
        body: JSON.stringify({ friend_id: userId }),
      })
      setFriendIds((currentIds)=>[...currentIds,userId])
    } catch (err) {
      setError(err.message)
    } finally {
      setAdding(null)
    }
  }

  async function removeFriend(userId) {
    if (!window.confirm('Are you sure you want to unfriend this user?')) {
      return
    }

    setError('')
    setRemoving(userId)
    
    try{
      await apiFetch(`${ENDPOINTS.friends}/${userId}`,{
        method: 'DELETE'
      })

      setFriendIds((currentIds) => currentIds.filter((id) => id !== userId ))

    } catch(err){
      setError(err.message)
    } finally {
      setRemoving(null)
    }
  }

  async function toggleBan(otherUser) {
    const action = otherUser.is_banned ? 'unban' : 'ban'
    const confirmed = window.confirm(`Are you sure you want to ${action} ${otherUser.username}?`)

    if(!confirmed) return

    setError('')
    setAdminAction(`${action}-${otherUser.id}`)

    try{
      await apiFetch(
        otherUser.is_banned
          ? ENDPOINTS.adminUnbanUser(otherUser.id)
          : ENDPOINTS.adminBanUser(otherUser.id),
        { method: 'PATCH' }
      )

      setUsers((currentUsers) =>
        currentUsers.map((item) =>
          item.id === otherUser.id
            ? { ...item, is_banned: !otherUser.is_banned }
            : item
        )
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setAdminAction(null)
    }
  }

  async function deleteUser(otherUser) {
    const confirmed = window.confirm(
      `Permanently delete ${otherUser.username}? This cannot be undone.`
    )

    if (!confirmed) return

    setError('')
    setAdminAction(`delete-${otherUser.id}`)

    try {
      await apiFetch(ENDPOINTS.adminDeleteUser(otherUser.id), {
        method: 'DELETE',
      })

      setUsers((currentUsers) =>
        currentUsers.filter((item) => item.id !== otherUser.id)
      )

      setFriendIds((currentIds) =>
        currentIds.filter((id) => id !== otherUser.id)
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setAdminAction(null)
    }  
  }

  const otherUsers = users.filter(
    (otherUser)=> 
      otherUser.id !== user?.id &&
      otherUser.username.toLowerCase().includes(search.toLowerCase())
    )
  
  const friends = otherUsers.filter((otherUser) => friendIds.includes(otherUser.id))

  const discoverUsers = otherUsers.filter((otherUser) => !friendIds.includes(otherUser.id))

  function renderUserCard(otherUser, isFriend) {
    const initials = (otherUser.username || '?')
      .slice(0, 2)
      .toUpperCase()

    const actionLoading =
      adminAction?.endsWith(otherUser.id)

    return (
      <div className="user-card" key={otherUser.id}>
        <div className="avatar">
          {initials}
        </div>

        <div className="user-card-info">
          <strong>{otherUser.username}</strong>

          <div className="user-card-labels">
            {isFriend && <span className="friend-label">Friend</span>}

            {otherUser.role === 'admin' && (
              <span className="admin-label">Admin</span>
            )}

            {otherUser.is_banned && (
              <span className="banned-label">Banned</span>
            )}
          </div>
        </div>

        <div className="user-card-actions">
          {isFriend ? (
            <button
              className="secondary-button"
              onClick={() => removeFriend(otherUser.id)}
              disabled={removing === otherUser.id || actionLoading}
            >
              {removing === otherUser.id ? 'Removing...' : 'Unfriend'}
            </button>
          ) : (
            <button
              className="primary-button"
              onClick={() => addFriend(otherUser.id)}
              disabled={adding === otherUser.id || actionLoading}
            >
              {adding === otherUser.id ? 'Adding...' : 'Add friend'}
            </button>
          )}

          {isAdmin && (
            <>
              <button
                className="secondary-button"
                onClick={() => toggleBan(otherUser)}
                disabled={actionLoading}
              >
                {actionLoading
                  ? 'Please wait...'
                  : otherUser.is_banned
                    ? 'Unban'
                    : 'Ban'}
              </button>

              <button
                className="danger-button"
                onClick={() => deleteUser(otherUser)}
                disabled={actionLoading}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    )
  }


  if (userLoading || loading) {
    return <p className="feed-loading">Loading friends...</p>
  }

  return (
    <div className="friends-page">
      <div className="friends-heading">
        <h1>Friends</h1>
        <p>Find people and connect with your community.</p>
      </div>

      <div className="friends-search">
        <input
          type="text"
          className="form-input"
          placeholder="Search users by username..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <p className="error-message">{error}</p>}

      <section className="friends-section">
        <div className="friends-section-heading">
          <h2>Your friends</h2>
          <span>{friends.length}</span>
        </div>

        {friends.length === 0 ? (
          <div className="friends-empty">
            <p>No friends found. Start connecting with people!</p>
          </div>
        ) : (
          <div className="users-list">
            {friends.map((otherUser) =>
              renderUserCard(otherUser, true)
            )}
          </div>
        )}
      </section>

      <section className="friends-section">
        <div className="friends-section-heading">
          <h2>Discover people</h2>
          <span>{discoverUsers.length}</span>
        </div>

        {discoverUsers.length === 0 ? (
          <div className="friends-empty">
            <p>No other users found.</p>
          </div>
        ) : (
          <div className="users-list">
            {discoverUsers.map((otherUser) =>
              renderUserCard(otherUser, false)
            )}
          </div>
        )}
      </section>
    </div>
  )
}
