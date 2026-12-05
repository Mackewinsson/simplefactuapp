import type { Metadata } from "next";
import { APP_DISPLAY_NAME } from "@/lib/branding";
import { publicRobots } from "@/lib/seo/robots";
import { canonicalUrl, getSiteUrl } from "@/lib/seo/site-url";

const OG_IMAGE_PATH = "/og-image.png";

export function defaultOpenGraphImage() {
  const base = getSiteUrl();
  return [{ url: `${base}${OG_IMAGE_PATH}`, alt: APP_DISPLAY_NAME }];
}

/** Shared openGraph + twitter fields for indexable marketing pages. */
export function buildPublicPageMetadata(params: {
  title: string;
  description: string;
  path?: string;
  openGraphType?: NonNullable<Metadata["openGraph"]> extends { type?: infer T }
    ? T
    : "website" | "article";
}): Pick<
  Metadata,
  "description" | "robots" | "alternates" | "openGraph" | "twitter"
> {
  const path = params.path ?? "/";
  const url = canonicalUrl(path);
  const ogType = params.openGraphType ?? "website";

  return {
    description: params.description,
    robots: publicRobots,
    alternates: { canonical: url },
    openGraph: {
      title: params.title,
      description: params.description,
      url,
      siteName: APP_DISPLAY_NAME,
      locale: "es_ES",
      type: ogType,
      images: defaultOpenGraphImage(),
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [OG_IMAGE_PATH],
    },
  };
}