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
    <div>
      <h1>Feed</h1>

      <form onSubmit={handlePost}>
        <p>
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
          />
        </p>

        <small>{title.length}/100 characters</small>

        <p>
          <textarea
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={250}
            rows={3}
            cols={40}
          />
        </p>

        <small>{content.length}/250 characters</small>

        <p>
          <label>
            <input
              type="radio"
              name="visibility"
              value="Public"
              checked={visibility === 'Public'}
              onChange={(e) => setVisibility(e.target.value)}
            />{' '}
            Public
          </label>{' '}
          <label>
            <input
              type="radio"
              name="visibility"
              value="Friends"
              checked={visibility === 'Friends'}
              onChange={(e) => setVisibility(e.target.value)}
            />{' '}
            Friends only
          </label>
        </p>
        <button type="submit" disabled={posting}>
          {posting ? 'Posting...' : 'Post'}
        </button>
      </form>

      {error && <p>{error}</p>}
      <hr />

      {posts.length === 0 && <p>No posts yet.</p>}

      {posts.map((post) => {
        const isOwner = post.user_id === user?.id
        const isEditing = editingId === post.id

        return (
          <article key={post.id}>
            {isEditing ? (
              <div>
                <h3>Edit Post</h3>

                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  maxLength={100}
                  placeholder="Title"
                />

                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  maxLength={250}
                  rows={3}
                />

                <p>
                  <label>
                    <input
                      type="radio"
                      name={`visibility-${post.id}`}
                      value="Public"
                      checked={editVisibility === 'Public'}
                      onChange={(e) => setEditVisibility(e.target.value)}
                    />
                    Public
                  </label>{' '}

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
                </p>

                <button
                  onClick={() => saveEdit(post.id)}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>

                <button onClick={cancelEditing} disabled={saving}>
                  Cancel
                </button>
              </div>
            ) : (
              <div>
                <h3>{post.title}</h3>
                <p>{post.content}</p>

                <small>
                  By {post.username} · {post.visibility}
                  {post.created_at &&
                    ` · ${new Date(post.created_at).toLocaleString()}`}
                </small>

                {isOwner && (
                  <div>
                    <button onClick={() => startEditing(post)}>
                      Edit
                    </button>

                    <button
                      onClick={() => deletePost(post.id)}
                      disabled={deleting === post.id}
                    >
                      {deleting === post.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}
