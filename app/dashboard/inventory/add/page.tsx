import { redirect } from "next/navigation";

export default function AddItemRedirect() {
  redirect("/inward");
  return null;
}
