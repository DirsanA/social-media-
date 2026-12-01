import { Camera, Film, Globe, Play } from "lucide-react";
import type { SocialPlatform } from "@/types/post";

export const PLATFORM_META: Record<
  SocialPlatform,
  {
    badge: string;
    iconTile: string;
    topAccent: string;
    Icon: typeof Film;
  }
> = {
  TikTok: {
    badge: "border-zinc-200 bg-zinc-100/80 text-zinc-800",
    iconTile: "border-zinc-200/90 bg-zinc-100/80 text-zinc-900",
    topAccent: "from-zinc-900/70 via-zinc-700/40 to-transparent",
    Icon: Film,
  },
  YouTube: {
    badge: "border-red-200/80 bg-red-50 text-red-700",
    iconTile: "border-red-200/80 bg-red-50 text-red-600",
    topAccent: "from-red-500/70 via-red-400/35 to-transparent",
    Icon: Play,
  },
  Instagram: {
    badge: "border-pink-200/80 bg-pink-50 text-pink-700",
    iconTile: "border-pink-200/80 bg-pink-50 text-pink-600",
    topAccent: "from-pink-500/70 via-fuchsia-400/35 to-transparent",
    Icon: Camera,
  },
  Facebook: {
    badge: "border-blue-200/90 bg-blue-50 text-blue-700",
    iconTile: "border-blue-200/90 bg-blue-50 text-blue-600",
    topAccent: "from-blue-600/75 via-blue-400/40 to-transparent",
    Icon: Globe,
  },
};

export function PlatformBadge({ platform }: { platform: SocialPlatform }) {
  const style = PLATFORM_META[platform];
  const Icon = style.Icon;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${style.badge}`}
    >
      <Icon className="h-3 w-3" />
      <span>{platform}</span>
    </span>
  );
}
