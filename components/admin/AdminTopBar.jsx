"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminTopBar({ active }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-topbar">
      <div className="admin-topbar-inner">
        <div className="admin-topbar-left">
          <span className="spec-tag">ADMIN</span>
          <Link href="/admin" className={active === "dashboard" ? "active" : ""}>Dashboard</Link>
          <Link href="/admin/posts/new" className={active === "new" ? "active" : ""}>New Post</Link>
          <Link href="/blog" target="_blank">View Blog ↗</Link>
        </div>
        <button type="button" className="admin-logout-btn" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? "Signing out…" : "Log Out"}
        </button>
      </div>
    </div>
  );
}
