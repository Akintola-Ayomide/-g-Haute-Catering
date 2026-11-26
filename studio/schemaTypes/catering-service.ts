import { defineField, defineType } from "sanity";

export const cateringService = defineType({
  name: "cateringService",
  title: "Catering service",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Service name", type: "string", validation: (Rule) => Rule.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "description", title: "Description", type: "text", rows: 5, validation: (Rule) => Rule.required() }),
    defineField({ name: "mainImage", title: "Main image", type: "imageWithAlt" }),
    defineField({ name: "images", title: "Additional images", type: "array", of: [{ type: "imageWithAlt" }] }),
    defineField({
      name: "inclusions",
      title: "What is included",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({ name: "displayOrder", title: "Display order", type: "number", initialValue: 10 }),
    defineField({ name: "published", title: "Published", type: "boolean", initialValue: true }),
  ],
  preview: { select: { title: "name", subtitle: "slug.current", media: "mainImage.asset" } },
});
