import { ReactNode } from "react";

export function LoginLayout({ children }: { children: ReactNode }) {
  return <div className="login-shell">{children}</div>;
}

export default LoginLayout;
