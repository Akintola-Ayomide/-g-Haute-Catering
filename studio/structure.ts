import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Ògó content")
    .items([
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      S.divider(),
      S.documentTypeListItem("menuCategory").title("Menu categories"),
      S.documentTypeListItem("menuItem").title("Menu items"),
      S.documentTypeListItem("cateringService").title("Catering services"),
      S.documentTypeListItem("cateringPackage").title("Packages"),
      S.documentTypeListItem("galleryImage").title("Gallery"),
      S.divider(),
      S.listItem()
        .title("Unpublished items")
        .child(
          S.documentList()
            .title("Unpublished items")
            .filter(
              '_type in ["menuItem","menuCategory","cateringService","cateringPackage","galleryImage"] && published != true',
            ),
        ),
    ]);
