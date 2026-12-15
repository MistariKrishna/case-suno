export const HOME_SECTIONS: readonly string[] = ["how-it-works", "services"];

/** "/", "/how-it-works", "/services" all show the home page */
export const isHomePath = (p: string) => p === "/" || HOME_SECTIONS.some((s) => p === `/${s}`);

/** Real URL for a nav item (no #) */
export const cleanHref = (item: { key: string; href: string; section?: string }) =>
  item.key === "home" ? "/" : item.section ? `/${item.section}` : item.href;

/** Updates the address bar without reloading or scrolling */
export const syncUrl = (section: string) => {
  if (typeof window === "undefined") return;
  const path = section === "home" ? "/" : `/${section}`;
  if (window.location.pathname !== path) window.history.replaceState(null, "", path);
};
export const LAWYER_LOGIN_HREF = "/login";