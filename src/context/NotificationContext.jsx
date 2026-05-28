import { createContext, useContext } from "react";
import { useNotifications } from "../hooks/useNotifications";
import { NotificationToast } from "./NotificationToast";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const notifs = useNotifications();

  return (
    <NotificationContext.Provider value={notifs}>
      {children}
      <NotificationToast notifs={notifs} />
    </NotificationContext.Provider>
  );
}

export const useNotificationContext = () => useContext(NotificationContext);