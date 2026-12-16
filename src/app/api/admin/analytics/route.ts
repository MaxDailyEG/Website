import { NextResponse, type NextRequest } from "next/server";
import { requireAdminRequest } from "@/lib/auth/session";
import { getAnalyticsSummary } from "@/lib/analytics/store";
import { getRepository } from "@/lib/database/repository";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await requireAdminRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [summary, store] = await Promise.all([
    getAnalyticsSummary(),
    getRepository().getAdminStore(),
  ]);

  const ga4MeasurementId =
    store.settings.ga4MeasurementId || process.env.NEXT_PUBLIC_GA4_ID || "";
  const gtmContainerId =
    store.settings.gtmContainerId || process.env.NEXT_PUBLIC_GTM_ID || "";
  const clarityProjectId =
    store.settings.clarityProjectId || process.env.NEXT_PUBLIC_CLARITY_ID || "";

  const productNameBySlug = new Map(store.products.map((p) => [p.slug, p.name]));

  return NextResponse.json({
    ...summary,
    topProducts: summary.topProducts.map((item) => ({
      slug: item.slug,
      name: productNameBySlug.get(item.slug) || item.slug,
      count: item.count,
    })),
    integrations: {
      ga4MeasurementId,
      gtmContainerId,
      clarityProjectId,
      ga4DashboardUrl: "https://analytics.google.com/analytics/web/",
      gtmDashboardUrl: "https://tagmanager.google.com/",
      clarityDashboardUrl: clarityProjectId
        ? `https://clarity.microsoft.com/projects/view/${clarityProjectId}/dashboard`
        : "https://clarity.microsoft.com/",
    },
  });
}
