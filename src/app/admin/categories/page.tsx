import { renderProtectedAdminTab } from "@/components/admin/render-admin";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  return renderProtectedAdminTab("categories");
}
