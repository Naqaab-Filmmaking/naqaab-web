import { event } from "./event";
import { film } from "./film";
import { heroSlide } from "./heroSlide";
import { announcement, galleryImage, memberNotice, person, siteSettings } from "./misc";

export const schemaTypes = [event, film, heroSlide, announcement, person, galleryImage, memberNotice, siteSettings];

/** Document types with exactly one document (no "create new" in the Studio). */
export const singletonTypes = new Set(["siteSettings"]);
