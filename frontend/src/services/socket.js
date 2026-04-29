import { io } from 'socket.io-client'

const SOCKET_URL = 'http://localhost:5000'

class SocketService {
    constructor() {
        this.socket = null
        this.connected = false
        this.listeners = {}
    }

    connect() {
        if (this.socket?.connected) return

        this.socket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
            autoConnect: true
        })

        this.socket.on('connect', () => {
            console.log('Socket connected:', this.socket.id)
            this.connected = true
        })

        this.socket.on('disconnect', () => {
            console.log('Socket disconnected')
            this.connected = false
        })

        this.socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error.message)
        })

        this.socket.on('error', (error) => {
            console.error('Socket error:', error)
        })
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect()
            this.socket = null
            this.connected = false
        }
    }

    emit(event, data) {
        if (this.socket?.connected) {
            this.socket.emit(event, data)
        }
    }

    on(event, callback) {
        if (this.socket) {
            this.socket.on(event, callback)
            if (!this.listeners[event]) {
                this.listeners[event] = []
            }
            this.listeners[event].push(callback)
        }
    }

    off(event, callback) {
        if (this.socket) {
            if (callback) {
                this.socket.off(event, callback)
            } else {
                this.socket.off(event)
            }
        }
    }
}

const socketService = new SocketService()

export default socketService
