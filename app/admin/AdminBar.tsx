import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "./actions";

export default function AdminBar({ email }: { email: string }) {
  return (
    <div className="admin-bar">
      <Link href="/admin" className="brand">Liftaura · Applications</Link>
      <div className="flex items-center gap-4">
        <span className="text-sm text-muted hidden sm:inline">{email}</span>
        <form action={logout}>
          <button type="submit" className="btn btn-ghost btn-sm">
            <LogOut size={14} /> Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
