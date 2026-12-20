import { useEffect, useState } from 'react'
import { useAuth } from '../context/login'
import { ENDPOINTS } from '../App'

export default function Feed() {
  const { apiFetch, user, userLoading } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [visibility, setVisibility] = useState('')
  const [posting, setPosting] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [editVisibility, setEditVisibility] = useState('')
  const [saving, setSaving] = useState(false)

  const [deleting, setDeleting] = useState(null)

  const isAdmin = user?.role === 'admin'

  async function loadPosts() {
    try{
      const data = await apiFetch(ENDPOINTS.posts)
      setPosts(data.posts || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if(userLoading) return

    if (!user) {
      setLoading(false)
      return
    }
    
    loadPosts()
  }, [userLoading,user])

  async function handlePost(e) {
    e.preventDefault()
    setError('')
    if (!title.trim()) return setError('Add a title')
    if (!content.trim()) return setError('Write something first')
    if (!visibility) return setError('Choose Public or Friends only')

    setPosting(true)
    try {
      await apiFetch(ENDPOINTS.createPost, {
        method: 'POST',
        body: JSON.stringify({ 
          title: title.trim(), 
          content: content.trim(), 
          visibility }),
      })
      setTitle('')
      setContent('')
      setVisibility('')
      await loadPosts()
    } catch (err) {
      setError(err.message)
    } finally {
      setPosting(false)
    }
  }

  function startEditing(post) {
    setEditingId(post.id)
    setEditTitle(post.title || '')
    setEditContent(post.content)
    setEditVisibility(post.visibility)
    setError('')
  }

  function cancelEditing() {
    setEditingId(null)
    setEditTitle('')
    setEditContent('')
    setEditVisibility('')
  }

  async function saveEdit(postId) {
    setError('')

    if (!editTitle.trim()) return setError('Add a title')
    if (!editContent.trim()) return setError('Write something first')
    if (!editVisibility) return setError('Choose Public or Friends only')

    setSaving(true)

    try{
      await apiFetch(ENDPOINTS.updatePost(postId), {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle.trim(),
          content: editContent.trim(),
          visibility: editVisibility,
        }),
      })

      cancelEditing()
      await loadPosts()
    } catch(err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function deletePost(postId) {
    const confirmed = window.confirm('Are you sure you want to delete this post?')

    if (!confirmed) return

    setError('')
    setDeleting(postId)

    try {
      await apiFetch(ENDPOINTS.deletePost(postId), {
        method: 'DELETE',
      })

      setPosts((currentPosts) =>
        currentPosts.filter((post) => post.id !== postId)
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setDeleting(null)
    }
  }

  if (userLoading || loading) {
    return <p>Loading feed...</p>
  }

  return (
    <div className="feed-page">
      <div className="feed-heading">
        <div>
          <h1>News Feed</h1>
          <p>See what's happening in your community.</p>
        </div>
      </div>

      <form className="create-post-card" onSubmit={handlePost}>
        <h2>Create a post</h2>

        <input
          className="form-input"
          placeholder="Give your post a title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
        />

        <div className="character-count">
          {title.length}/100 characters
        </div>

        <textarea
          className="form-input post-textarea"
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={250}
          rows={4}
        />

        <div className="character-count">
          {content.length}/250 characters
        </div>

        <div className="create-post-footer">
          <div className="visibility-options">
            <label>
              <input
                type="radio"
                name="visibility"
                value="Public"
                checked={visibility === 'Public'}
                onChange={(e) => setVisibility(e.target.value)}
              />
              Public
            </label>

            <label>
              <input
                type="radio"
                name="visibility"
                value="Friends"
                checked={visibility === 'Friends'}
                onChange={(e) => setVisibility(e.target.value)}
              />
              Friends only
            </label>
          </div>

          <button className="primary-button" type="submit" disabled={posting}>
            {posting ? 'Posting...' : 'Publish post'}
          </button>
        </div>
      </form>

      {error && <p className="error-message">{error}</p>}

      <div className="posts-section">
        <div className="posts-heading">
          <h2>Recent posts</h2>
          <span>{posts.length} posts</span>
        </div>

        {posts.length === 0 && (
          <div className="empty-feed">
            <h3>No posts yet</h3>
            <p>Be the first to share something with the community.</p>
          </div>
        )}

        {posts.map((post) => {
          const isOwner = post.user_id === user?.id
          const canManage = isOwner || isAdmin
          const isEditing = editingId === post.id

          const initials = (post.username || '?')
            .slice(0, 2)
            .toUpperCase()

          return (
            <article className="post-card" key={post.id}>
              {isEditing ? (
                <div className="edit-post">
                  <h3>Edit post</h3>

                  <input
                    className="form-input"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    maxLength={100}
                    placeholder="Title"
                  />

                  <textarea
                    className="form-input post-textarea"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    maxLength={250}
                    rows={4}
                  />

                  <div className="visibility-options edit-visibility">
                    <label>
                      <input
                        type="radio"
                        name={`visibility-${post.id}`}
                        value="Public"
                        checked={editVisibility === 'Public'}
                        onChange={(e) => setEditVisibility(e.target.value)}
                      />
                      Public
                    </label>

                    <label>
                      <input
                        type="radio"
                        name={`visibility-${post.id}`}
                        value="Friends"
                        checked={editVisibility === 'Friends'}
                        onChange={(e) => setEditVisibility(e.target.value)}
                      />
                      Friends only
                    </label>
                  </div>

                  <div className="post-actions">
                    <button
                      className="primary-button"
                      onClick={() => saveEdit(post.id)}
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save changes'}
                    </button>

                    <button
                      className="secondary-button"
                      onClick={cancelEditing}
                      disabled={saving}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="post-author">
                    <div className="avatar">
                      {initials}
                    </div>

                    <div className="post-author-info">
                      <strong>{post.username}</strong>
                      <span>
                        {post.created_at
                          ? new Date(post.created_at).toLocaleString()
                          : 'Recently'}
                      </span>
                    </div>

                    <span className={`visibility-badge ${
                      post.visibility === 'Public' ? 'public' : 'friends'
                    }`}>
                      {post.visibility}
                    </span>
                  </div>

                  <div className="post-content">
                    <h3>{post.title}</h3>
                    <p>{post.content}</p>
                  </div>

                  {canManage && (
                    <div className="post-actions">
                      <button
                        className="secondary-button"
                        onClick={() => startEditing(post)}
                      >
                        Edit
                      </button>

                      <button
                        className="danger-button"
                        onClick={() => deletePost(post.id)}
                        disabled={deleting === post.id}
                      >
                        {deleting === post.id ? 'Deleting...' : 'Delete'}
                      </button>

                      {isAdmin && !isOwner && (
                        <span className="admin-note">Admin controls</span>
                      )}
                    </div>
                  )}
                </>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
