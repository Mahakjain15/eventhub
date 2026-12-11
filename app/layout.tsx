import "./globals.css";
export const metadata = { title: "EventHub — Make your next event unmissable", description: "Create beautiful event pages, collect registrations and manage participants." };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1" /></head><body>{children}</body></html>);
}
