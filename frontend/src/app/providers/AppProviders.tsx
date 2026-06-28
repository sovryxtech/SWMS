import { Provider } from "react-redux";
import { store } from "@/store";
import { useEffect } from "react";
import { fetchProfile } from "@/store/authSlice";
import { I18nProvider } from "@/i18n";

function InitAuth() {
  useEffect(() => {
    const token =
      sessionStorage.getItem("token") || localStorage.getItem("token");
    if (token) {
      store.dispatch(fetchProfile());
    }
  }, []);
  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <I18nProvider>
        <InitAuth />
        {children}
      </I18nProvider>
    </Provider>
  );
}
