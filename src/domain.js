export const productionOrigin = "https://avesadventures.com";

export function publicUrl(path = "/", origin = productionOrigin) {
  return origin + path.replace(/\/$/, "") + "/";
}
