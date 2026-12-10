const under = (path, base) => path === base || path.startsWith(base + "/");

export function parentPortalSection(path) {
  if (path === "/parent") return { area: "home", title: "Portal Ibu Bapa" };
  if (path === "/parent/select-child") return { area: "children", title: "Pilih Profil Anak" };
  if (path === "/parent/children") return { area: "children", title: "Urus Anak" };
  if (under(path, "/parent/children") || under(path, "/parent/child")) return { area: "children", title: "Profil Anak" };
  if (under(path, "/parent/rewards")) return { area: "rewards", title: "Ganjaran Keluarga" };
  if (under(path, "/parent/approvals")) return { area: "approvals", title: "Kelulusan Ganjaran" };
  if (under(path, "/parent/profile")) return { area: "profile", title: "Profil Penjaga" };
  if (under(path, "/parent/billing") || under(path, "/premium")) return { area: "billing", title: "Pelan & Langganan" };
  if (under(path, "/parent/tips")) return { area: "tips", title: "Panduan Ibu Bapa" };
  if (under(path, "/notifications")) return { area: "notifications", title: "Notifikasi" };
  return { area: null, title: null };
}

export function parentMobileArea(path) {
  const { area } = parentPortalSection(path);
  if (area === "approvals") return "rewards";
  return ["home","children","rewards"].includes(area) ? area : area ? "more" : null;
}
