import { Server } from 'socket.io';
import cookie from 'cookie';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

let io = null;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: 'http://localhost:5173', // Update origin for cookies to work
      methods: ['GET', 'POST'],
      credentials: true, // Required for HTTP-only cookies
    },
    pingTimeout: 60000,
  });

  io.use(async (socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie;
      if (!cookieHeader) {
        return next(new Error('Authentication error: No cookies found'));
      }

      const cookies = cookie.parse(cookieHeader);
      const token = cookies.jwt;

      if (!token) {
        return next(new Error('Authentication error: No JWT found'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      const user = await User.findById(decoded.userId).select('-password');

      if (!user || user.role !== 'admin') {
        return next(new Error('Authentication error: Not authorized as admin'));
      }

      socket.user = user;
      next();
    } catch (error) {
      console.error('[Socket] Auth error:', error.message);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io has not been initialized yet!');
  }
  return io;
};

/**
 * Broadcasts a damage alert to all connected clients
 * @param {Object} inspectionData - The inspection document containing damage details and vehicle info
 */
export const emitDamageAlert = (inspectionData) => {
  if (!io) {
    console.warn('[Socket] Attempted to emit damage alert before Socket.io initialization.');
    return;
  }
  console.log(`[Socket] Emitting damage_alert for inspection: ${inspectionData._id}`);
  io.emit('damage_alert', inspectionData);
};

export const emitInspectionCompleted = (inspectionData) => {
  if (!io) return;
  console.log(`[Socket] Emitting inspection_completed for inspection: ${inspectionData._id}`);
  io.emit('inspection_completed', inspectionData);
};
