import { Navbar } from "@/components/Navbar";
import { HomeFeed } from "@/components/HomeFeed";
import { getInitialPosts } from "@/lib/posts-server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { posts, error } = await getInitialPosts();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <HomeFeed initialPosts={posts} initialError={error} />
      <footer className="border-t border-zinc-200/70 bg-white py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 text-xs text-zinc-500 sm:px-6">
          <span>ClipShare — Simple social link sharing</span>
          <span>No sign-up required</span>
        </div>
      </footer>
    </div>
  );
}
