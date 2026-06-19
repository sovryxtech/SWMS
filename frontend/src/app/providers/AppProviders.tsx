import { Provider } from "react-redux";
import { store } from "@/store";
import { useEffect } from "react";
import { fetchProfile } from "@/store/authSlice";

function InitAuth() {
  useEffect(() => {
    const token =
      sessionStorage.getItem("token") || localStorage.getItem("token");
    if (token) {
      // Try to load profile; if it fails, user will need to login again
      store.dispatch(fetchProfile());
    }
  }, []);
  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <InitAuth />
      {children}
    </Provider>
  );
}
