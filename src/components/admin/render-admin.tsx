import React from "react";
import { redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/auth/session";
import { getRepository } from "@/lib/database/repository";
import { AdminDashboard, type AdminTabKey } from "@/components/admin/AdminDashboard";

export async function renderProtectedAdminTab(tab: AdminTabKey) {
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  const store = await getRepository().getAdminStore();
  return <AdminDashboard initialStore={store} adminEmail={session.email} initialTab={tab} />;
}
