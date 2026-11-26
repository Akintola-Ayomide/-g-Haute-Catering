import { defineField, defineType } from "sanity";

export const cateringPackage = defineType({
  name: "cateringPackage",
  title: "Catering package",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Package name", type: "string", validation: (Rule) => Rule.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "description", title: "Description", type: "text", rows: 5, validation: (Rule) => Rule.required() }),
    defineField({ name: "image", title: "Image", type: "imageWithAlt" }),
    defineField({
      name: "menuItems",
      title: "Dishes in this package",
      type: "array",
      of: [{ type: "reference", to: [{ type: "menuItem" }] }],
    }),
    defineField({
      name: "services",
      title: "Services included",
      type: "array",
      of: [{ type: "reference", to: [{ type: "cateringService" }] }],
    }),
    defineField({
      name: "minGuests",
      title: "Minimum guests",
      type: "number",
      initialValue: 10,
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({ name: "maxGuests", title: "Maximum guests", description: "Leave empty for no upper limit.", type: "number" }),
    defineField({
      name: "pricingModel",
      title: "Pricing model",
      type: "string",
      options: {
        list: [
          { title: "Fixed event price", value: "fixed" },
          { title: "Per guest", value: "per_person" },
          { title: "Starting at", value: "starting_at" },
          { title: "Bespoke quotation", value: "custom" },
        ],
        layout: "radio",
      },
      initialValue: "custom",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "price",
      title: "Guide price (₦)",
      type: "number",
      description: "Leave empty for bespoke quotation.",
      validation: (Rule) => Rule.min(0),
    }),
    defineField({ name: "currency", title: "Currency", type: "string", initialValue: "NGN", readOnly: true }),
    defineField({
      name: "extras",
      title: "Optional additions",
      type: "array",
      of: [
        {
          type: "object",
          name: "packageExtra",
          fields: [
            defineField({ name: "name", type: "string", validation: (Rule) => Rule.required() }),
            defineField({ name: "description", type: "string" }),
            defineField({ name: "price", title: "Price (₦)", type: "number" }),
          ],
          preview: { select: { title: "name", subtitle: "description" } },
        },
      ],
    }),
    defineField({ name: "featured", title: "Featured", type: "boolean", initialValue: false }),
    defineField({ name: "displayOrder", title: "Display order", type: "number", initialValue: 10 }),
    defineField({ name: "published", title: "Published", type: "boolean", initialValue: true }),
  ],
  preview: { select: { title: "name", subtitle: "pricingModel", media: "image.asset" } },
});
