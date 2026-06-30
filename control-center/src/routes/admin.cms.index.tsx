import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/cms/")({
  component: CmsIndexRedirect,
});

function CmsIndexRedirect() {
  const navigate = Route.useNavigate();

  useEffect(() => {
    navigate({ to: "/admin/cms/$page", params: { page: "home" }, replace: true });
  }, [navigate]);

  return null;
}
