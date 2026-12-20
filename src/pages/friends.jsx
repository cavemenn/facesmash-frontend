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

              <button 
                onClick={() => addFriend(otherUser.id)}
                disabled={isFriend || adding === otherUser.id}
              >
                {isFriend ? 'Friends' : adding === otherUser.id ? 'Adding...' : 'Add Friend'}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
