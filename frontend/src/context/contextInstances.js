import { createContext } from 'react';

// Keep context objects in a separate file so Vite hot reload never creates duplicate contexts
export const AuthContext = createContext(null);
export const DataContext = createContext(null);
export const BookingContext = createContext(null);
