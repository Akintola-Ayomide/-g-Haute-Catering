import { defineField, defineType } from "sanity";

export const menuCategory = defineType({
  name: "menuCategory",
  title: "Menu category",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (Rule) => Rule.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 80 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "description", title: "Description", type: "text", rows: 2 }),
    defineField({ name: "image", title: "Category image", type: "imageWithAlt" }),
    defineField({
      name: "displayOrder",
      title: "Display order",
      type: "number",
      initialValue: 10,
      validation: (Rule) => Rule.required().min(0),
    }),
    defineField({
      name: "published",
      title: "Published",
      description: "Only published categories appear on the public site.",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: { select: { title: "name", subtitle: "slug.current", media: "image.asset" } },
  orderings: [
    {
      title: "Display order",
      name: "displayOrderAsc",
      by: [{ field: "displayOrder", direction: "asc" }],
    },
  ],
});
