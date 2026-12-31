export const blogApi =
  "https://bxhgpvkkeyguovvyqsft.supabase.co/functions/v1/onejuan-blog";

export const validSlug = (s: string) =>
  typeof s === "string" && s.length <= 160 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
