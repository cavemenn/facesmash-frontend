import { useEffect, useState } from 'react'
import { useAuth } from '../context/login'
import { ENDPOINTS } from '../App'

export default function Friends() {
  const { apiFetch, user, userLoading } = useAuth()
  const [users, setUsers] = useState([])
  const [friendIds, setFriendIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(null)
  const [removing, setRemoving] = useState(null)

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

  const otherUsers = users.filter((otherUser)=> otherUser.id !== user?.id)

  if (userLoading || loading) {
    return <p>Loading friends...</p>
  }

  return (
    <div>
      <h1>Friends</h1>
      {error && <p>{error}</p>}
      {otherUsers.length === 0 && <p>No other users found.</p>}
      <ul>
        {otherUsers.map((otherUser)=>{
          const isFriend = friendIds.includes(otherUser.id)

          return (
            <li key={otherUser.id}>
              {otherUser.username}{' '}

              {isFriend ? (
                <button
                  onClick={() => removeFriend(otherUser.id)}
                  disabled={removing === otherUser.id}
                >
                  {removing === otherUser.id ? 'Removing...' : 'Unfriend'}
                </button>
              ) : (
                <button
                  onClick={() => addFriend(otherUser.id)}
                  disabled={adding === otherUser.id}
                >
                  {adding === otherUser.id ? 'Adding...' : 'Add Friend'}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
