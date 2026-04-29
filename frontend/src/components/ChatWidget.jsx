import React, { useState, useEffect, useContext, useRef } from 'react'
import { AuthContext } from '../App'
import api from '../services/api'
import socketService from '../services/socket'

function ChatWidget() {
  const { user } = useContext(AuthContext)
  const [isOpen, setIsOpen] = useState(false)
  const [conversations, setConversations] = useState([])
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const messagesEndRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  useEffect(() => {
    if (user) {
      socketService.connect()
      socketService.emit('authenticate', user.id)
      
      socketService.on('new_message', handleNewMessage)
      socketService.on('user_typing', handleUserTyping)
      socketService.on('user_stop_typing', handleUserStopTyping)

      fetchConversations()
      fetchUnreadCount()

      return () => {
        socketService.off('new_message', handleNewMessage)
        socketService.off('user_typing', handleUserTyping)
        socketService.off('user_stop_typing', handleUserStopTyping)
      }
    }
  }, [user])

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.id)
      socketService.emit('join_conversation', selectedConversation.id)
    }
  }, [selectedConversation])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleNewMessage = (data) => {
    if (selectedConversation && data.conversationId === selectedConversation.id) {
      setMessages(prev => [...prev, data.message])
    }
    setUnreadCount(prev => prev + 1)
    fetchConversations()
  }

  const handleUserTyping = (data) => {
    console.log('User typing:', data)
  }

  const handleUserStopTyping = (data) => {
    console.log('User stop typing:', data)
  }

  const fetchConversations = async () => {
    try {
      const res = await api.get('/chat/conversations')
      setConversations(res.data.data)
    } catch (error) {
      console.error('Failed to fetch conversations')
    }
  }

  const fetchMessages = async (conversationId) => {
    setLoading(true)
    try {
      const res = await api.get(`/chat/${conversationId}/messages`)
      setMessages(res.data.data)
    } catch (error) {
      console.error('Failed to fetch messages')
    } finally {
      setLoading(false)
    }
  }

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/chat/unread')
      setUnreadCount(res.data.data.unread)
    } catch (error) {
      console.error('Failed to fetch unread count')
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedConversation) return

    const messageData = {
      message: newMessage,
      messageType: 'text'
    }

    try {
      const res = await api.post(`/chat/${selectedConversation.id}/messages`, messageData)
      
      socketService.emit('send_message', {
        conversationId: selectedConversation.id,
        message: res.data.data,
        senderId: user.id,
        senderName: user.name
      })

      setMessages(prev => [...prev, res.data.data])
      setNewMessage('')
      fetchConversations()
    } catch (error) {
      console.error('Failed to send message')
    }
  }

  const handleInputChange = (e) => {
    setNewMessage(e.target.value)

    socketService.emit('typing', {
      conversationId: selectedConversation.id,
      userId: user.id,
      userName: user.name
    })

    clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = setTimeout(() => {
      socketService.emit('stop_typing', {
        conversationId: selectedConversation.id,
        userId: user.id
      })
    }, 2000)
  }

  const startAdminChat = async () => {
    try {
      const res = await api.post('/chat/admin-conversation')
      const conversationId = res.data.data.conversationId
      
      const [conversation] = conversations.filter(c => c.id === conversationId)
      if (!conversation) {
        await fetchConversations()
      }
      
      setSelectedConversation({ id: conversationId })
    } catch (error) {
      console.error('Failed to start admin chat')
    }
  }

  if (!user) return null

  return (
    <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1050 }}>
      {isOpen ? (
        <div className="card shadow-lg" style={{ width: '380px', maxHeight: '500px' }}>
          <div className="card-header bg-success text-white d-flex justify-content-between align-items-center py-3">
            <div>
              <h6 className="mb-0">Chat Support</h6>
              <small>Real-time messaging</small>
            </div>
            <button className="btn btn-link text-white" onClick={() => setIsOpen(false)}>
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          {!selectedConversation ? (
            <div className="card-body">
              <div className="d-grid gap-2">
                <button className="btn btn-success" onClick={startAdminChat}>
                  <i className="bi bi-headset me-2"></i>
                  Chat with Admin
                </button>
              </div>
              
              <hr />
              
              <h6 className="mb-3">Conversations</h6>
              {conversations.length === 0 ? (
                <p className="text-muted text-center">No conversations yet</p>
              ) : (
                <div className="list-group">
                  {conversations.map(conv => (
                    <button
                      key={conv.id}
                      className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                      onClick={() => setSelectedConversation(conv)}
                    >
                      <div>
                        <strong>{conv.participant_name || 'Admin'}</strong>
                        <br />
                        <small className="text-muted">{conv.last_message?.substring(0, 30)}...</small>
                      </div>
                      {conv.unread_count > 0 && (
                        <span className="badge bg-danger">{conv.unread_count}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="card-header py-2 d-flex align-items-center">
                <button className="btn btn-link btn-sm me-2" onClick={() => {
                  socketService.emit('leave_conversation', selectedConversation.id)
                  setSelectedConversation(null)
                }}>
                  <i className="bi bi-arrow-left"></i>
                </button>
                <strong>{selectedConversation.participant_name || 'Admin'}</strong>
              </div>

              <div className="card-body p-2" style={{ height: '280px', overflowY: 'auto' }}>
                {loading ? (
                  <div className="text-center">
                    <div className="spinner-border spinner-border-sm"></div>
                  </div>
                ) : (
                  <div>
                    {messages.map((msg, index) => {
                      const isMe = msg.sender_id === user.id
                      return (
                        <div
                          key={msg.id || index}
                          className={`mb-2 d-flex ${isMe ? 'justify-content-end' : 'justify-content-start'}`}
                        >
                          <div
                            className={`p-2 rounded ${isMe ? 'bg-success text-white' : 'bg-light'}`}
                            style={{ maxWidth: '75%' }}
                          >
                            <small className="d-block mb-1">{msg.sender_name}</small>
                            <div>{msg.message}</div>
                            <small className="text-muted d-block mt-1" style={{ fontSize: '0.7rem' }}>
                              {new Date(msg.created_at).toLocaleTimeString()}
                            </small>
                          </div>
                        </div>
                      )
                    })}
                    <div ref={messagesEndRef}></div>
                  </div>
                )}
              </div>

              <div className="card-footer p-2">
                <form onSubmit={handleSendMessage} className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={handleInputChange}
                  />
                  <button type="submit" className="btn btn-success" disabled={!newMessage.trim()}>
                    <i className="bi bi-send"></i>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          className="btn btn-success rounded-circle p-3 shadow-lg position-relative"
          onClick={() => setIsOpen(true)}
          style={{ width: '60px', height: '60px' }}
        >
          <i className="bi bi-chat-dots fs-4"></i>
          {unreadCount > 0 && (
            <span
              className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
              style={{ fontSize: '0.7rem' }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      )}
    </div>
  )
}

export default ChatWidget