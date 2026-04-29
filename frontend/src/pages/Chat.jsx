import React, { useState, useEffect, useContext, useRef } from 'react'
import { AuthContext } from '../App'
import api from '../services/api'
import socketService from '../services/socket'
import Sidebar from '../components/Sidebar'
import Loading from '../components/Loading'

function Chat() {
  const { user } = useContext(AuthContext)
  const [conversations, setConversations] = useState([])
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [users, setUsers] = useState([])
  const [showUserModal, setShowUserModal] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (!user) return
    
    socketService.connect()
    socketService.emit('authenticate', user.id)

    socketService.on('new_message', handleNewMessage)

    fetchConversations()
    if (user.role === 'admin') {
      fetchUsers()
    }

    return () => {
      socketService.off('new_message', handleNewMessage)
    }
  }, [user])

  useEffect(() => {
    if (selectedConversation?.id) {
      console.log('Conversation changed, loading messages for:', selectedConversation.id)
      loadMessages(selectedConversation.id)
      socketService.emit('join_conversation', selectedConversation.id)
    }
    return () => {
      if (selectedConversation?.id) {
        socketService.emit('leave_conversation', selectedConversation.id)
      }
    }
  }, [selectedConversation?.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleNewMessage = (data) => {
    if (selectedConversation?.id === data.conversationId) {
      setMessages(prev => [...prev, data.message])
    }
    fetchConversations()
  }

  const fetchConversations = async () => {
    try {
      const res = await api.get('/chat/conversations')
      const data = res.data.data || []
      setConversations(data)
      
      if (selectedConversation && !data.find(c => c.id === selectedConversation.id)) {
        setSelectedConversation(null)
        setMessages([])
      }
    } catch (error) {
      console.error('Fetch conversations error:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const res = await api.get('/chat/users')
      setUsers(res.data.data || [])
    } catch (error) {
      console.error('Fetch users error:', error)
    }
  }

  const loadMessages = async (conversationId) => {
    setMessagesLoading(true)
    try {
      const res = await api.get(`/chat/${conversationId}/messages`)
      setMessages(res.data.data || [])
    } catch (error) {
      console.error('Fetch messages error:', error)
      setMessages([])
    } finally {
      setMessagesLoading(false)
    }
  }

  const handleSelectUser = (u) => {
    console.log('Selected user:', u.id, u.name)
    createConversation(u.id, u.name)
  }

  const createConversation = async (userId, userName) => {
    console.log('Creating conversation with userId:', userId, 'name:', userName)
    try {
      const res = await api.post(`/chat/user-conversation/${userId}`)
      console.log('Response:', res.data)
      
      const conversationId = res.data.data?.conversationId
      
      if (!conversationId) {
        console.error('No conversation ID in response:', res.data)
        alert('Failed to create conversation: ' + (res.data.message || 'Unknown error'))
        return
      }

      setShowUserModal(false)
      
      const newConv = {
        id: conversationId,
        participant_name: userName
      }
      console.log('Setting selected conversation:', newConv)
      setSelectedConversation(newConv)
      
    } catch (error) {
      console.error('Create conversation error:', error)
      console.error('Error response:', error.response?.data)
      alert('Failed to start conversation: ' + (error.response?.data?.message || error.message))
    }
  }

  const startAdminChat = async () => {
    try {
      const res = await api.post('/chat/admin-conversation')
      const conversationId = res.data.data?.conversationId
      
      if (!conversationId) {
        console.error('No conversation ID')
        return
      }

      setSelectedConversation({
        id: conversationId,
        participant_name: 'Admin'
      })
    } catch (error) {
      console.error('Start admin chat error:', error)
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedConversation) return

    try {
      const res = await api.post(`/chat/${selectedConversation.id}/messages`, {
        message: newMessage,
        messageType: 'text'
      })
      
      socketService.emit('send_message', {
        conversationId: selectedConversation.id,
        message: res.data.data,
        senderId: user.id,
        senderName: user.name
      })

      setMessages(prev => [...prev, res.data.data])
      setNewMessage('')
    } catch (error) {
      console.error('Send message error:', error)
    }
  }

  if (loading) return <Loading />

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 p-3 p-lg-4 admin-content">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-4 col-lg-3">
              <div className="card">
                <div className="card-header bg-success text-white d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Messages</h5>
                  <button 
                    className="btn btn-sm btn-light" 
                    onClick={() => user.role === 'admin' ? setShowUserModal(true) : startAdminChat()}
                    title={user.role === 'admin' ? "Start new conversation" : "Chat with admin"}
                  >
                    <i className="bi bi-plus-lg"></i>
                  </button>
                </div>
                <div className="card-body p-0" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                  {conversations.length === 0 ? (
                    <div className="p-3 text-center text-muted">
                      <i className="bi bi-chat-left-text fs-1 d-block mb-2"></i>
                      <p className="mb-0">No conversations yet</p>
                      <button 
                        className="btn btn-sm btn-success mt-2" 
                        onClick={user.role === 'admin' ? () => setShowUserModal(true) : startAdminChat}
                      >
                        Start Chat
                      </button>
                    </div>
                  ) : (
                    <div className="list-group list-group-flush">
                      {conversations.map(conv => (
                        <button
                          key={conv.id}
                          className={`list-group-item list-group-item-action ${selectedConversation?.id === conv.id ? 'active' : ''}`}
                          onClick={() => setSelectedConversation(conv)}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <div className="text-truncate">
                              <strong>{conv.participant_name || 'Admin'}</strong>
                              <br />
                              <small className={selectedConversation?.id === conv.id ? 'text-white-50' : 'text-muted'}>
                                {conv.last_message ? conv.last_message.substring(0, 25) + (conv.last_message.length > 25 ? '...' : '') : 'No messages'}
                              </small>
                            </div>
                            <div className="text-end">
                              {conv.last_message_at && (
                                <small className={`d-block ${selectedConversation?.id === conv.id ? 'text-white-50' : 'text-muted'}`}>
                                  {new Date(conv.last_message_at).toLocaleDateString()}
                                </small>
                              )}
                              {conv.unread_count > 0 && (
                                <span className="badge bg-danger ms-1">{conv.unread_count}</span>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-8 col-lg-9">
              <div className="card" style={{ height: '550px' }}>
                {selectedConversation ? (
                  <>
                    <div className="card-header bg-light d-flex align-items-center">
                      <i className="bi bi-person-circle fs-4 me-2"></i>
                      <strong>{selectedConversation.participant_name || 'Admin'}</strong>
                    </div>
                    <div className="card-body p-3" style={{ height: '400px', overflowY: 'auto' }}>
                      {messagesLoading ? (
                        <div className="text-center py-5">
                          <div className="spinner-border spinner-border-sm text-success mb-2"></div>
                          <p className="text-muted small">Loading...</p>
                        </div>
                      ) : messages.length === 0 ? (
                        <div className="text-center text-muted py-5">
                          <i className="bi bi-chat-left fs-1 d-block mb-2"></i>
                          <p>No messages yet. Send a message to start the conversation!</p>
                        </div>
                      ) : (
                        <div>
                          {messages.map((msg, index) => (
                            <div
                              key={msg.id || index}
                              className={`mb-3 d-flex ${msg.sender_id === user.id ? 'justify-content-end' : 'justify-content-start'}`}
                            >
                              <div
                                className={`p-3 rounded-3 ${msg.sender_id === user.id ? 'bg-success text-white' : 'bg-light'}`}
                                style={{ maxWidth: '70%' }}
                              >
                                <div className="mb-1">{msg.message}</div>
                                <small className={msg.sender_id === user.id ? 'text-white-50' : 'text-muted'} style={{ fontSize: '0.75rem' }}>
                                  {msg.sender_name} - {new Date(msg.created_at).toLocaleString()}
                                </small>
                              </div>
                            </div>
                          ))}
                          <div ref={messagesEndRef}></div>
                        </div>
                      )}
                    </div>
                    <div className="card-footer">
                      <form onSubmit={handleSendMessage} className="d-flex gap-2">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Type your message..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                        />
                        <button type="submit" className="btn btn-success" disabled={!newMessage.trim()}>
                          <i className="bi bi-send"></i>
                        </button>
                      </form>
                    </div>
                  </>
                ) : (
                  <div className="card-body d-flex align-items-center justify-content-center text-muted">
                    <div className="text-center">
                      <i className="bi bi-chat-dots fs-1 d-block mb-3"></i>
                      <p>Select a conversation or start a new one</p>
                      <button className="btn btn-success" onClick={user.role === 'admin' ? () => setShowUserModal(true) : startAdminChat}>
                        <i className="bi bi-plus-lg me-2"></i>
                        New Conversation
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showUserModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Start Conversation</h5>
                <button type="button" className="btn-close" onClick={() => setShowUserModal(false)}></button>
              </div>
              <div className="modal-body">
                {users.length === 0 ? (
                  <p className="text-muted text-center py-4">
                    <i className="bi bi-people fs-1 d-block mb-2"></i>
                    No users available to chat with.
                  </p>
                ) : (
                  <div className="list-group">
                    {users.map(u => (
                      <button
                        key={u.id}
                        className="list-group-item list-group-item-action d-flex align-items-center"
                        onClick={() => handleSelectUser(u)}
                      >
                        <img
                          src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=random`}
                          alt={u.name}
                          className="rounded-circle me-3"
                          style={{ width: '40px', height: '40px' }}
                        />
                        <div className="flex-grow-1">
                          <strong>{u.name}</strong>
                          <br />
                          <small className="text-muted">{u.email}</small>
                        </div>
                        <span className="badge bg-secondary">{u.role}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Chat