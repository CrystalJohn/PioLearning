// DEPRECATED: Đã chuyển sang MERN stack
// File này được giữ lại để tránh lỗi import, nhưng không sử dụng nữa

// import { createClient } from '@supabase/supabase-js';
// import type { Database } from './types';

// const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
// const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Mock supabase object để tránh lỗi khi import
export const supabase = {
  from: () => ({
    select: () => Promise.resolve({ data: null, error: new Error('Supabase không còn được sử dụng. Vui lòng dùng API MERN stack.') }),
    insert: () => Promise.resolve({ data: null, error: new Error('Supabase không còn được sử dụng. Vui lòng dùng API MERN stack.') }),
    update: () => Promise.resolve({ data: null, error: new Error('Supabase không còn được sử dụng. Vui lòng dùng API MERN stack.') }),
    delete: () => Promise.resolve({ data: null, error: new Error('Supabase không còn được sử dụng. Vui lòng dùng API MERN stack.') }),
  }),
  auth: {
    signInWithPassword: () => Promise.resolve({ data: null, error: new Error('Supabase không còn được sử dụng. Vui lòng dùng API MERN stack.') }),
    signUp: () => Promise.resolve({ data: null, error: new Error('Supabase không còn được sử dụng. Vui lòng dùng API MERN stack.') }),
    signOut: () => Promise.resolve({ error: new Error('Supabase không còn được sử dụng. Vui lòng dùng API MERN stack.') }),
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
  functions: {
    invoke: () => Promise.resolve({ data: null, error: new Error('Supabase không còn được sử dụng. Vui lòng dùng API MERN stack.') }),
  },
  rpc: () => Promise.resolve({ data: null, error: new Error('Supabase không còn được sử dụng. Vui lòng dùng API MERN stack.') }),
} as any;