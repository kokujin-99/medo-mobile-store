declare module "#auth-utils" {
  interface User {
    id: string;
    email: string;
    role: "owner" | "editor";
  }
  interface UserSession {
    loggedInAt: number;
  }
}
export {};
