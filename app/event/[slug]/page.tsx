import { notFound } from "next/navigation";
import EventPage from "@/components/EventPage";
import { loadPublicEvent } from "@/lib/publicEvent";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: any) {
  const d = await loadPublicEvent(params.slug);
  return d ? { title: d.event.name, description: d.event.description.slice(0, 150), openGraph: { title: d.event.name } } : { title: "Event not found" };
}
export default async function Page({ params }: { params: { slug: string } }) {
  const d = await loadPublicEvent(params.slug);
  if (!d) notFound();
  return <EventPage event={d.event} sections={d.event.sections} fields={d.event.fields} state={d.state} />;
}
