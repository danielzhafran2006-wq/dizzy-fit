import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dizzy Fit — Training, Fuel & Readiness",
    short_name: "Dizzy Fit",
    description:
      "Systematic workout logging, macro & calorie tracking, smoothed body analytics, and explainable recovery readiness.",
    start_url: "/dashboard",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F7F6F3",
    theme_color: "#EA580C",
    categories: ["fitness", "health", "sports"],
    icons: [
      {
        src: "/icons/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
