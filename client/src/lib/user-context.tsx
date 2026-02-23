import { createContext, useContext, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

interface UserContextType {
  currentUserId: number;
  setCurrentUserId: (id: number) => void;
  users: any[];
  currentUser: any | undefined;
}

const UserContext = createContext<UserContextType>({
  currentUserId: 1,
  setCurrentUserId: () => {},
  users: [],
  currentUser: undefined,
});

export function UserProvider({ children }: { children: ReactNode }) {
  const [currentUserId, setCurrentUserId] = useState(1);

  const { data: users = [] } = useQuery({
    queryKey: ["/api/users"],
    queryFn: api.users.list,
  });

  const currentUser = users.find((u: any) => u.id === currentUserId);

  return (
    <UserContext.Provider value={{ currentUserId, setCurrentUserId, users, currentUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
