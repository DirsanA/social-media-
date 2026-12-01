export type SocialPlatform = "TikTok" | "YouTube" | "Instagram" | "Facebook";

export interface SocialPost {
  id: string;
  title: string;
  description: string;
  platform: SocialPlatform;
  url: string;
  initialViews: number;
  currentViews: number;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalPosts: number;
  startingViews: number;
  currentViews: number;
  totalIncrease: number;
}
