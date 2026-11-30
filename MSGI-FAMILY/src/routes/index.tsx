import { createFileRoute } from "@tanstack/react-router";
import { MsgiJourney } from "@/components/MsgiJourney";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MSGI Family — One Family. Many Campuses." },
      { name: "description", content: "Enter the MSGI Family: the campus community for MSEC and MCW students, alumni and faculty." },
      { property: "og:title", content: "MSGI Family — One Family. Many Campuses." },
      { property: "og:description", content: "Walk through the gates and join the MSEC & MCW community." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MsgiJourney,
});
