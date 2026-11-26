import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";

import { schemaTypes } from "./schemaTypes";
import { structure } from "./structure";

const projectId =
  process.env.SANITY_STUDIO_PROJECT_ID ?? process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET ?? process.env.NEXT_PUBLIC_SANITY_DATASET;

if (!projectId || !dataset) {
  throw new Error(
    "Sanity Studio needs SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET. " +
      "Set them in studio/.env.local (see the README) before running the Studio.",
  );
}

export default defineConfig({
  name: "ogo-catering",
  title: "Ògó Haute Catering — Content",
  projectId,
  dataset,
  basePath: "/studio",
  plugins: [structureTool({ structure }), visionTool()],
  schema: { types: schemaTypes },
  document: {
    actions: (input) => input.filter(({ action }) => action !== "delete"),
  },
});
