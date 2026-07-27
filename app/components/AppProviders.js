"use client";
import { SocketProvider } from "../lib/socketContext";
import { useCurrentUser } from "../lib/useCurrentUser";

export default function AppProviders({ children }) {
  const user = useCurrentUser();
  // console.log("Current User: ", user);

  return (
    <SocketProvider userId={user?.userId}> {/* ⚠️ confirm this key matches your JWT payload */}
      {children}
    </SocketProvider>
  );
}