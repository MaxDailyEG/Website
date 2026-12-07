import { getRepository } from "@/lib/database/repository";
import { HomeExperience } from "@/components/home/HomeExperience";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getRepository().getPublicStorefront();
  return <HomeExperience data={data} />;
}
