import { notFound } from "next/navigation";
import EventPage from "@/components/EventPage";
import { loadPublicEvent } from "@/lib/publicEvent";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: any) {
  const { slug } = await params;
  const d = await loadPublicEvent(slug);
  return d ? { title: d.event.name, description: d.event.description.slice(0, 150), openGraph: { title: d.event.name } } : { title: "Event not found" };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await loadPublicEvent(slug);
  if (!d) notFound();
  return <EventPage event={d.event} sections={d.event.sections} fields={d.event.fields} state={d.state} />;
}
