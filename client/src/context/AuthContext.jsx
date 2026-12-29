
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  loginUser,
  refreshAccessToken,
  getCurrentUser,
  logoutUser,
} from "../components/services/authService";

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const sessionRestoreStarted = useRef(false);

  // Restore session when the application starts
  useEffect(() => {
    if (sessionRestoreStarted.current) return;

    sessionRestoreStarted.current = true;

    const restoreSession = async () => {
      try {
        const refreshData = await refreshAccessToken();

        const userData = await getCurrentUser(
          refreshData.accessToken
        );

        setAccessToken(refreshData.accessToken);
        setUser(userData.user);
      } catch {
        setAccessToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Login
  const login = async (credentials) => {
    const data = await loginUser(credentials);

    setAccessToken(data.accessToken);
    setUser(data.user);

    return data.user;
  };

  // Logout
  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  const value = {
    user,
    accessToken,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook
export const useAuth = () => {
  return useContext(AuthContext);
};

export default AuthProvider;
