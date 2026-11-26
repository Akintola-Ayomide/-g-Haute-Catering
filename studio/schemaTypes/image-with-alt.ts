import { defineField, defineType } from "sanity";

export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Image",
  type: "object",
  options: { collapsible: true },
  fields: [
    defineField({
      name: "asset",
      title: "Image file",
      type: "image",
      options: { hotspot: true },
      validation: (Rule) => Rule.required().error("Please upload an image."),
    }),
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describe the image for screen readers and search engines.",
      validation: (Rule) => Rule.required().min(8).max(180),
    }),
  ],
  preview: {
    select: { media: "asset", title: "alt" },
    prepare({ media, title }) {
      return { media, title: title || "Image", subtitle: "Image with alt text" };
    },
  },
});
