import { redirect } from "next/navigation";

export default function UserRegistrationStatsRedirectPage() {
  redirect("/users?tab=stats");
}
