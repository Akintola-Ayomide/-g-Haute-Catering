export const siteSettingsQuery = /* groq */ `
  *[_type == "siteSettings"][0]{
    businessName,
    shortName,
    logo{asset, alt},
    description,
    whatsappNumber,
    contactEmail,
    phoneNumber,
    address,
    instagramUrl,
    socialLinks[]{label, url},
    openingHours,
    announcement,
    defaultEnquiryInstructions
  }
`;

export const menuCategoriesQuery = /* groq */ `
  *[_type == "menuCategory" && published == true]
  | order(displayOrder asc, name asc){
    "id": _id,
    name,
    "slug": slug.current,
    description,
    image{asset, alt},
    displayOrder
  }
`;

export const menuItemsQuery = /* groq */ `
  *[_type == "menuItem" && published == true]
  | order(displayOrder asc, name asc){
    "id": _id,
    name,
    "slug": slug.current,
    mainImage{asset, alt},
    images[]{asset, alt},
    shortDescription,
    description,
    category->{
      "id": _id,
      name,
      "slug": slug.current,
      published
    },
    price,
    pricingType,
    currency,
    availability,
    availabilityNote,
    dietary,
    allergens,
    featured,
    displayOrder
  }
`;

export const servicesQuery = /* groq */ `
  *[_type == "cateringService" && published == true]
  | order(displayOrder asc, name asc){
    "id": _id,
    name,
    "slug": slug.current,
    description,
    mainImage{asset, alt},
    images[]{asset, alt},
    inclusions,
    displayOrder
  }
`;

export const packagesQuery = /* groq */ `
  *[_type == "cateringPackage" && published == true]
  | order(displayOrder asc, name asc){
    "id": _id,
    name,
    "slug": slug.current,
    description,
    image{asset, alt},
    menuItems[]->{
      "id": _id,
      name,
      "slug": slug.current,
      availability,
      published
    },
    services[]->{
      "id": _id,
      name,
      "slug": slug.current,
      published
    },
    minGuests,
    maxGuests,
    pricingModel,
    price,
    currency,
    extras[]{name, description, price},
    featured,
    displayOrder
  }
`;

export const galleryQuery = /* groq */ `
  *[_type == "galleryImage" && published == true]
  | order(displayOrder asc, _createdAt asc){
    "id": _id,
    image{asset, alt},
    caption,
    category,
    alt,
    displayOrder
  }
`;
