import { Navbar } from "@/components/Navbar";
import { AdminDashboard } from "@/components/AdminDashboard";
import { getInitialPosts } from "@/lib/posts-server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { posts, error } = await getInitialPosts();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <AdminDashboard initialPosts={posts} initialError={error} />
    </div>
  );
}
