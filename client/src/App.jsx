import { useEffect, useState } from 'react'

const emptyFormData = { name: '', email: '', password: '' }

const App = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState(emptyFormData)
  const [submitError, setSubmitError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingUserId, setEditingUserId] = useState('')
  const [editFormData, setEditFormData] = useState(emptyFormData)
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [activeUserId, setActiveUserId] = useState('')
  const [activeAction, setActiveAction] = useState('')

  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch('/api/users')

      if (!response.ok) throw new Error('Failed to fetch users')

      const data = await response.json()
      setUsers(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create user')
      }

      setUsers((currentUsers) => [data, ...currentUsers])
      setFormData(emptyFormData)
      setSuccessMessage('User created successfully')
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const startEditing = (user) => {
    setEditingUserId(user._id)
    setEditFormData({
      name: user.name,
      email: user.email,
      password: '',
    })
    setActionError('')
    setActionMessage('')
    setSubmitError('')
    setSuccessMessage('')
  }

  const cancelEditing = () => {
    setEditingUserId('')
    setEditFormData(emptyFormData)
    setActionError('')
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    if (!editingUserId) return

    setActionError('')
    setActionMessage('')
    setActiveUserId(editingUserId)
    setActiveAction('update')

    const payload = {
      name: editFormData.name,
      email: editFormData.email,
    }

    if (editFormData.password) {
      payload.password = editFormData.password
    }

    try {
      const response = await fetch(`/api/users/${editingUserId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update user')
      }

      setUsers((currentUsers) =>
        currentUsers.map((user) => (user._id === editingUserId ? data : user))
      )
      cancelEditing()
      setActionMessage('User updated successfully')
    } catch (err) {
      setActionError(err.message)
    } finally {
      setActiveUserId('')
      setActiveAction('')
    }
  }

  const handleDelete = async (user) => {
    const confirmed = window.confirm(`Delete ${user.name}?`)
    if (!confirmed) return

    setActionError('')
    setActionMessage('')
    setActiveUserId(user._id)
    setActiveAction('delete')

    try {
      const response = await fetch(`/api/users/${user._id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete user')
      }

      setUsers((currentUsers) =>
        currentUsers.filter((currentUser) => currentUser._id !== user._id)
      )

      if (editingUserId === user._id) {
        cancelEditing()
      }

      setActionMessage(data.message || 'User deleted successfully')
    } catch (err) {
      setActionError(err.message)
    } finally {
      setActiveUserId('')
      setActiveAction('')
    }
  }

  return (
    <div className='p-6 max-w-2xl mx-auto'>
      <h1 className='text-4xl text-cyan-500 font-bold mb-6'>User Management</h1>

      <form onSubmit={handleSubmit} className='mb-10 p-6 border rounded-lg bg-gray-50'>
        <h2 className='text-xl mb-4 font-semibold'>Create New User</h2>
        <div className='flex flex-col space-y-4'>
          <input 
            type="text" 
            placeholder="Name"
            className='border p-2 rounded'
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            required
          />
          <input 
            type="email" 
            placeholder="Email"
            className='border p-2 rounded'
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className='border p-2 rounded'
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            minLength={6}
            required
          />
          {submitError && <p className='text-red-500'>{submitError}</p>}
          {successMessage && <p className='text-green-600'>{successMessage}</p>}
          <button 
            type="submit" 
            disabled={isSubmitting}
            className='bg-cyan-500 text-white p-2 rounded hover:bg-cyan-600 transition'
          >
            {isSubmitting ? 'Creating...' : 'Add User'}
          </button>
        </div>
      </form>

      <hr />

      <h2 className='text-2xl mt-8 font-semibold'>Existing Users</h2>
      {loading && <p className='mt-4'>Loading users...</p>}
      {error && <p className='mt-4 text-red-500'>{error}</p>}
      {actionError && <p className='mt-4 text-red-500'>{actionError}</p>}
      {actionMessage && <p className='mt-4 text-green-600'>{actionMessage}</p>}

      {!loading && !error && (
        <div className='mt-6 space-y-3'>
          {users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            users.map((user) => (
              <div key={user._id} className='rounded border p-4 shadow-sm'>
                {editingUserId === user._id ? (
                  <form onSubmit={handleUpdate} className='space-y-4'>
                    <div className='flex flex-col space-y-3'>
                      <input
                        type='text'
                        placeholder='Name'
                        className='border p-2 rounded'
                        value={editFormData.name}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            name: e.target.value,
                          })
                        }
                        required
                      />
                      <input
                        type='email'
                        placeholder='Email'
                        className='border p-2 rounded'
                        value={editFormData.email}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            email: e.target.value,
                          })
                        }
                        required
                      />
                      <input
                        type='password'
                        placeholder='New password (optional)'
                        className='border p-2 rounded'
                        value={editFormData.password}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            password: e.target.value,
                          })
                        }
                        minLength={6}
                      />
                      <p className='text-sm text-gray-500'>
                        Leave the password blank to keep the current one.
                      </p>
                    </div>

                    <div className='flex gap-2'>
                      <button
                        type='submit'
                        disabled={activeUserId === user._id}
                        className='bg-cyan-500 text-white px-4 py-2 rounded hover:bg-cyan-600 transition disabled:opacity-60'
                      >
                        {activeUserId === user._id && activeAction === 'update'
                          ? 'Saving...'
                          : 'Save'}
                      </button>
                      <button
                        type='button'
                        onClick={cancelEditing}
                        disabled={activeUserId === user._id}
                        className='border px-4 py-2 rounded hover:bg-gray-50 transition disabled:opacity-60'
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
                    <div>
                      <h2 className='text-xl font-semibold'>{user.name}</h2>
                      <p className='text-gray-600'>{user.email}</p>
                    </div>

                    <div className='flex gap-2'>
                      <button
                        type='button'
                        onClick={() => startEditing(user)}
                        disabled={Boolean(activeUserId)}
                        className='border border-cyan-500 text-cyan-600 px-4 py-2 rounded hover:bg-cyan-50 transition disabled:opacity-60'
                      >
                        Edit
                      </button>
                      <button
                        type='button'
                        onClick={() => handleDelete(user)}
                        disabled={Boolean(activeUserId)}
                        className='bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition disabled:opacity-60'
                      >
                        {activeUserId === user._id && activeAction === 'delete'
                          ? 'Deleting...'
                          : 'Delete'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default App
