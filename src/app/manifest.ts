import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rubiks",
    short_name: "Rubiks",
    description: "Hardware · Software · AI",
    start_url: "/",
    display: "browser",
    background_color: "#FFFFFF",
    theme_color: "#7C3AED",
    icons: [
      { src: "/brand/favicon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/rubiks-app-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
