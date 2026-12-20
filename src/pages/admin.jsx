
import { useEffect, useState } from 'react'
import { useAuth } from '../context/login'
import { ENDPOINTS } from '../App'

export default function Admin() {
  const { apiFetch, user, userLoading } = useAuth()

  const [users, setUsers] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [processingUser, setProcessingUser] = useState(null)
  const [processingPost, setProcessingPost] = useState(null)

  async function loadAdminData() {
    setLoading(true)
    setError('')

    try {
      const [usersData, postsData] = await Promise.all([
        apiFetch(ENDPOINTS.users),
        apiFetch(ENDPOINTS.posts),
      ])

      setUsers(usersData.users || [])
      setPosts(postsData.posts || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (userLoading) return

    if (!user) {
      setLoading(false)
      return
    }

    if (user.role !== 'admin') {
      setLoading(false)
      return
    }

    loadAdminData()
  }, [userLoading, user])

  async function toggleBan(targetUser) {
    const action = targetUser.is_banned ? 'unban' : 'ban'

    if (!window.confirm(
      `Are you sure you want to ${action} ${targetUser.username}?`
    )) {
      return
    }

    setError('')
    setProcessingUser(targetUser.id)

    try {
      const endpoint = targetUser.is_banned
        ? ENDPOINTS.adminUnbanUser(targetUser.id)
        : ENDPOINTS.adminBanUser(targetUser.id)

      await apiFetch(endpoint, {
        method: 'PATCH',
      })

      setUsers(currentUsers =>
        currentUsers.map(currentUser =>
          currentUser.id === targetUser.id
            ? { ...currentUser, is_banned: !targetUser.is_banned }
            : currentUser
        )
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setProcessingUser(null)
    }
  }

  async function deleteUser(targetUser) {
    if (!window.confirm(
      `Permanently delete ${targetUser.username}? Their posts and friendships may also be deleted.`
    )) {
      return
    }

    setError('')
    setProcessingUser(targetUser.id)

    try {
      await apiFetch(ENDPOINTS.adminDeleteUser(targetUser.id), {
        method: 'DELETE',
      })

      setUsers(currentUsers =>
        currentUsers.filter(currentUser => currentUser.id !== targetUser.id)
      )

      setPosts(currentPosts =>
        currentPosts.filter(post => post.user_id !== targetUser.id)
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setProcessingUser(null)
    }
  }

  async function deletePost(post) {
    if (!window.confirm(
      `Delete this post by ${post.username}?`
    )) {
      return
    }

    setError('')
    setProcessingPost(post.id)

    try {
      await apiFetch(ENDPOINTS.deletePost(post.id), {
        method: 'DELETE',
      })

      setPosts(currentPosts =>
        currentPosts.filter(currentPost => currentPost.id !== post.id)
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setProcessingPost(null)
    }
  }

  async function updatePost(post) {
    const title = window.prompt('Edit post title:', post.title || '')

    if (title === null) return

    const content = window.prompt('Edit post content:', post.content)

    if (content === null) return

    const visibility = window.prompt(
      'Enter Public or Friends:',
      post.visibility
    )

    if (visibility === null) return

    if (!title.trim()) {
      setError('Post title cannot be empty.')
      return
    }

    if (!content.trim()) {
      setError('Post content cannot be empty.')
      return
    }

    if (!['Public', 'Friends'].includes(visibility.trim())) {
      setError('Visibility must be Public or Friends.')
      return
    }

    setError('')
    setProcessingPost(post.id)

    try {
      const data = await apiFetch(ENDPOINTS.updatePost(post.id), {
        method: 'PATCH',
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          visibility: visibility.trim(),
        }),
      })

      await loadAdminData()
    } catch (err) {
      setError(err.message)
    } finally {
      setProcessingPost(null)
    }
  }

  if (userLoading || loading) {
    return <p>Loading admin page...</p>
  }

  if (!user) {
    return <p>Please log in to continue.</p>
  }

  if (user.role !== 'admin') {
    return <h1>You are not authorised to view this page.</h1>
  }

  return (
    <div>
      <h1>Admin Dashboard</h1>

      {error && <p>{error}</p>}

      <section>
        <h2>Users ({users.length})</h2>

        {users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <ul>
            {users.map(targetUser => (
              <li key={targetUser.id}>
                <strong>{targetUser.username}</strong>
                {' '}({targetUser.role})
                {' '}

                {targetUser.is_banned ? (
                  <span>Banned</span>
                ) : (
                  <span>Active</span>
                )}

                {' '}

                {targetUser.id !== user.id && (
                  <>
                    <button
                      onClick={() => toggleBan(targetUser)}
                      disabled={processingUser === targetUser.id}
                    >
                      {processingUser === targetUser.id
                        ? 'Processing...'
                        : targetUser.is_banned
                          ? 'Unban'
                          : 'Ban'}
                    </button>

                    <button
                      onClick={() => deleteUser(targetUser)}
                      disabled={processingUser === targetUser.id}
                    >
                      Delete User
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Posts ({posts.length})</h2>

        {posts.length === 0 ? (
          <p>No posts found.</p>
        ) : (
          <ul>
            {posts.map(post => (
              <li key={post.id}>
                <h3>{post.title}</h3>
                <p>By: {post.username}</p>
                <p>{post.content}</p>
                <p>Visibility: {post.visibility}</p>

                <button
                  onClick={() => updatePost(post)}
                  disabled={processingPost === post.id}
                >
                  {processingPost === post.id ? 'Processing...' : 'Edit Post'}
                </button>

                <button
                  onClick={() => deletePost(post)}
                  disabled={processingPost === post.id}
                >
                  Delete Post
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
