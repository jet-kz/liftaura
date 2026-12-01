import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin-auth";
import LoginForm from "./LoginForm";

export default async function AdminLoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="container" style={{ maxWidth: 420, paddingTop: "18vh" }}>
      <p className="eyebrow">Liftaura Initiative</p>
      <h1 className="section-title" style={{ fontSize: "2rem" }}>Admin sign in</h1>
      <p className="text-muted text-sm mb-8">Only authorised Liftaura administrators can access applications.</p>
      <LoginForm />
    </div>
  );
}
