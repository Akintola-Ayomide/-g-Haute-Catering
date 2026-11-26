import { defineField, defineType } from "sanity";

export const menuItem = defineType({
  name: "menuItem",
  title: "Menu item",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Dish name", type: "string", validation: (Rule) => Rule.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "mainImage", title: "Main image", type: "imageWithAlt" }),
    defineField({
      name: "images",
      title: "Additional images",
      type: "array",
      of: [{ type: "imageWithAlt" }],
    }),
    defineField({
      name: "shortDescription",
      title: "Short description",
      description: "One sentence for menu cards and search results.",
      type: "text",
      rows: 2,
      validation: (Rule) => Rule.required().max(240),
    }),
    defineField({ name: "description", title: "Full description", type: "text", rows: 4 }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "menuCategory" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "price",
      title: "Guide price (₦)",
      type: "number",
      description: "Leave empty when pricing is on request.",
      validation: (Rule) => Rule.min(0),
    }),
    defineField({
      name: "pricingType",
      title: "Pricing type",
      type: "string",
      options: {
        list: [
          { title: "Fixed price", value: "fixed" },
          { title: "Per tray", value: "per_tray" },
          { title: "Per serving", value: "per_serving" },
          { title: "On request", value: "on_request" },
        ],
        layout: "radio",
      },
      initialValue: "on_request",
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "currency", title: "Currency", type: "string", initialValue: "NGN", readOnly: true }),
    defineField({
      name: "availability",
      title: "Availability",
      type: "string",
      options: {
        list: [
          { title: "Available", value: "available" },
          { title: "Limited", value: "limited" },
          { title: "Seasonal", value: "seasonal" },
          { title: "Unavailable", value: "unavailable" },
        ],
        layout: "radio",
      },
      initialValue: "available",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "availabilityNote",
      title: "Availability note",
      description: "For example: minimum 20 servings, or confirm 10 days ahead.",
      type: "string",
    }),
    defineField({ name: "dietary", title: "Dietary tags", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "allergens", title: "Allergens", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "featured", title: "Featured", type: "boolean", initialValue: false }),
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
      description: "Unpublished dishes cannot be selected in an enquiry.",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "shortDescription",
      media: "mainImage.asset",
      availability: "availability",
    },
    prepare({ title, subtitle, media, availability }) {
      return {
        title,
        subtitle: availability && availability !== "available" ? `${availability} · ${subtitle ?? ""}` : subtitle,
        media,
      };
    },
  },
});
