import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[ContentFlow] Missing Supabase env vars. Copy .env.example to .env and fill in your project credentials.'
  );
}

const REMEMBER_KEY = 'cf-remember-me';

/**
 * "Remember me" toggles whether the session survives browser restarts
 * (localStorage) or dies when the tab closes (sessionStorage).
 */
const dynamicStorage = {
  getItem: (key: string) => {
    const remember = localStorage.getItem(REMEMBER_KEY) !== 'false';
    return (remember ? localStorage : sessionStorage).getItem(key);
  },
  setItem: (key: string, value: string) => {
    const remember = localStorage.getItem(REMEMBER_KEY) !== 'false';
    (remember ? localStorage : sessionStorage).setItem(key, value);
  },
  removeItem: (key: string) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  },
};

export function setRememberMe(remember: boolean) {
  localStorage.setItem(REMEMBER_KEY, String(remember));
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: dynamicStorage,
  },
});
