import { defineField, defineType } from "sanity";

export const galleryImage = defineType({
  name: "galleryImage",
  title: "Gallery image",
  type: "document",
  fields: [
    defineField({ name: "image", title: "Image", type: "imageWithAlt", validation: (Rule) => Rule.required() }),
    defineField({ name: "caption", title: "Caption", type: "string" }),
    defineField({
      name: "alt",
      title: "Alternative caption text",
      description: "Falls back to the image alt text when left empty.",
      type: "string",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: ["Weddings", "Corporate", "Buffets", "Small Chops", "Drinks", "Plated", "Other"],
      },
      initialValue: "Weddings",
    }),
    defineField({ name: "displayOrder", title: "Display order", type: "number", initialValue: 10 }),
    defineField({ name: "published", title: "Published", type: "boolean", initialValue: true }),
  ],
  preview: { select: { title: "caption", subtitle: "category", media: "image.asset" } },
});
