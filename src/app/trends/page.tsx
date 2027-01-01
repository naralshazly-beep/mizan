import { redirect } from "next/navigation";

// The trends room moved into the operations room.
export default function TrendsRedirect() {
  redirect("/ops/trends");
}
