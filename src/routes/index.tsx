import { createFileRoute } from "@tanstack/react-router";
import { App } from "@/components/bureau/app";

export const Route = createFileRoute("/")({
  component: App,
});
