import type { DonorRecord } from "../types/database";

export interface DonationStats {
  total_donations: number;
  total_blood_collected: number; // in ml
  average_days_between_donations?: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export const BADGES: Record<string, Badge> = {
  FIRST_DONATION: {
    id: "first_donation",
    name: "First Drop",
    description: "Completed your first blood donation",
    icon: "🩸",
    color: "bg-red-100 text-red-800",
  },
  FIVE_DONATIONS: {
    id: "five_donations",
    name: "Regular Donor",
    description: "Completed 5 blood donations",
    icon: "🎖️",
    color: "bg-orange-100 text-orange-800",
  },
  TEN_DONATIONS: {
    id: "ten_donations",
    name: "Dedicated Hero",
    description: "Completed 10 blood donations",
    icon: "⭐",
    color: "bg-yellow-100 text-yellow-800",
  },
  TWENTY_DONATIONS: {
    id: "twenty_donations",
    name: "Lifesaver",
    description: "Completed 20 blood donations",
    icon: "🏆",
    color: "bg-blue-100 text-blue-800",
  },
  FIFTY_DONATIONS: {
    id: "fifty_donations",
    name: "Legend",
    description: "Completed 50 blood donations",
    icon: "👑",
    color: "bg-purple-100 text-purple-800",
  },
  ONE_LITER: {
    id: "one_liter",
    name: "Gallon Giver",
    description: "Donated 1 liter (1000 ml) of blood",
    icon: "🥤",
    color: "bg-green-100 text-green-800",
  },
  TWO_LITERS: {
    id: "two_liters",
    name: "Double Impact",
    description: "Donated 2 liters (2000 ml) of blood",
    icon: "🎯",
    color: "bg-emerald-100 text-emerald-800",
  },
};

/**
 * Get earned badges for a donor based on statistics
 */
export function getEarnedBadges(stats: DonationStats): Badge[] {
  const earned: Badge[] = [];

  if (stats.total_donations >= 1) earned.push(BADGES.FIRST_DONATION);
  if (stats.total_donations >= 5) earned.push(BADGES.FIVE_DONATIONS);
  if (stats.total_donations >= 10) earned.push(BADGES.TEN_DONATIONS);
  if (stats.total_donations >= 20) earned.push(BADGES.TWENTY_DONATIONS);
  if (stats.total_donations >= 50) earned.push(BADGES.FIFTY_DONATIONS);
  
  if (stats.total_blood_collected >= 1000) earned.push(BADGES.ONE_LITER);
  if (stats.total_blood_collected >= 2000) earned.push(BADGES.TWO_LITERS);

  return earned;
}

/**
 * Calculate progress towards a next badge milestone
 */
export function getNextBadgeMilestone(stats: DonationStats) {
  const earned = getEarnedBadges(stats);
  const earnedIds = earned.map((b) => b.id);

  const progressionOrder = [
    "first_donation",
    "five_donations",
    "one_liter",
    "ten_donations",
    "twenty_donations",
    "two_liters",
    "fifty_donations",
  ];

  for (const badgeId of progressionOrder) {
    if (!earnedIds.includes(badgeId)) {
      const badgeKey = badgeId.toUpperCase();
      const badge = BADGES[badgeKey];
      if (badge) {
        return {
          badge,
          progress: calculateBadgeProgress(badgeId, stats),
        };
      }
    }
  }

  return null;
}

function calculateBadgeProgress(badgeId: string, stats: DonationStats) {
  let current = 0;
  let target = 1;

  switch (badgeId) {
    case "first_donation":
      current = Math.min(stats.total_donations, 1);
      target = 1;
      break;
    case "five_donations":
      current = Math.min(stats.total_donations, 5);
      target = 5;
      break;
    case "ten_donations":
      current = Math.min(stats.total_donations, 10);
      target = 10;
      break;
    case "twenty_donations":
      current = Math.min(stats.total_donations, 20);
      target = 20;
      break;
    case "fifty_donations":
      current = Math.min(stats.total_donations, 50);
      target = 50;
      break;
    case "one_liter":
      current = Math.min(stats.total_blood_collected, 1000);
      target = 1000;
      break;
    case "two_liters":
      current = Math.min(stats.total_blood_collected, 2000);
      target = 2000;
      break;
  }

  const percentage = Math.round((current / target) * 100);
  return { current, target, percentage };
}

/**
 * Get badge rank based on number of badges
 */
export function getBadgeRank(badgeCount: number): string {
  if (badgeCount === 0) return "Newcomer";
  if (badgeCount <= 2) return "Bronze";
  if (badgeCount <= 4) return "Silver";
  if (badgeCount <= 5) return "Gold";
  if (badgeCount <= 6) return "Platinum";
  return "Diamond";
}
