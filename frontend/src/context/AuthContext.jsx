import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../utils/api';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  // `token` is a simple "is authenticated" flag. Authentication itself is
  // handled by the httpOnly session cookie set by the backend - this value
  // is never read by the browser, it just lets the route guards in App.jsx
  // know a session exists.
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch the extended profile (name, address, photo, etc.)
  const fetchUserInfo = useCallback(async () => {
    try {
      const { data } = await api.get("/user-info/me");
      setUserInfo(data.data);
    } catch (err) {
      // Not every user has filled in their profile yet - that's fine, the
      // app routes unverified users to the profile form.
      setUserInfo(null);
    }
  }, []);

  // Rehydrate the session from the cookie on first load / page refresh.
  // This is what makes "stay logged in after refresh" actually work -
  // previously `user` was never restored here, so a refresh always bounced
  // an otherwise-valid session back to the login screen.
  const bootstrapSession = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
      setToken(true);
      await fetchUserInfo();
    } catch (err) {
      setUser(null);
      setToken(null);
      setUserInfo(null);
    } finally {
      setLoading(false);
    }
  }, [fetchUserInfo]);

  useEffect(() => {
    bootstrapSession();
  }, [bootstrapSession]);

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password });
    setUser(data.user);
    setToken(true);
    await fetchUserInfo();
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // even if the request fails, clear local state so the UI logs out
    } finally {
      setUser(null);
      setToken(null);
      setUserInfo(null);
    }
  };

  return (
    <AuthCtx.Provider
      value={{
        user,
        setUser,
        token,
        userInfo,
        setUserInfo,
        fetchUserInfo,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthCtx.Provider>
  );
}
