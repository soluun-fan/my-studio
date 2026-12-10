import { redirect } from "next/navigation";

export default async function AdultDeelPage() {
  redirect("/studio?kind=deel");
}
