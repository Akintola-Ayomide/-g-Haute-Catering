import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "businessName",
      title: "Business name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "shortName",
      title: "Short name",
      description: "Used where space is tight, for example the logo and page titles.",
      type: "string",
      validation: (Rule) => Rule.required().max(24),
    }),
    defineField({ name: "logo", title: "Logo (optional)", type: "imageWithAlt" }),
    defineField({
      name: "description",
      title: "Site description",
      description: "Used in search results and social previews.",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(320),
    }),
    defineField({
      name: "whatsappNumber",
      title: "WhatsApp number",
      description: "Include the country code, e.g. +234 800 000 0000.",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "phoneNumber", title: "Phone number", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "contactEmail", title: "Contact email", type: "string", validation: (Rule) => Rule.required().email() }),
    defineField({
      name: "address",
      title: "Address",
      description: "This appears publicly. Use the address you are happy to publish.",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "openingHours", title: "Opening hours", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "announcement", title: "Announcement bar (optional)", type: "string" }),
    defineField({
      name: "defaultEnquiryInstructions",
      title: "Enquiry instructions",
      type: "text",
      rows: 3,
    }),
    defineField({ name: "instagramUrl", title: "Instagram URL (optional)", type: "url" }),
    defineField({
      name: "socialLinks",
      title: "Other social links",
      type: "array",
      of: [
        {
          type: "object",
          name: "socialLink",
          fields: [
            defineField({ name: "label", type: "string", validation: (Rule) => Rule.required() }),
            defineField({ name: "url", type: "url", validation: (Rule) => Rule.required() }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        },
      ],
    }),
  ],
  preview: { select: { title: "businessName", subtitle: "contactEmail" } },
});
