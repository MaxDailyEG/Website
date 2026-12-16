import { getRepository } from "@/lib/database/repository";
import { HomeExperience } from "@/components/home/HomeExperience";

export const revalidate = 3600;

export default async function HomePage() {
  const data = await getRepository().getPublicStorefront();
  return <HomeExperience data={data} />;
}
