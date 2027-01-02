import type { FC, ReactNode } from "react";
import { useLocation } from "react-router-dom";
import ErrorBoundary from "./ErrorBoundary";

/** An ErrorBoundary that recovers when the visitor navigates somewhere else. */
const RouteErrorBoundary: FC<{ children: ReactNode }> = ({ children }) => {
  const { key } = useLocation();
  return <ErrorBoundary resetKey={key}>{children}</ErrorBoundary>;
};

export default RouteErrorBoundary;
