import type { AdminMember, AdminOverview } from "@/lib/types";
import { daysFromNow, monthLabels } from "./helpers";

const months6 = monthLabels(6);
const collections = [2150, 2480, 2260, 2900, 3120, 3480];

function adminMember(
  id: string,
  name: string,
  initials: string,
  circleName: string,
  role: AdminMember["role"],
  status: AdminMember["status"],
  totalContributed: number,
  joinedDaysAgo: number,
  lastPaymentDaysAgo: number | null,
): AdminMember {
  return {
    id,
    name,
    initials,
    circleName,
    role,
    status,
    totalContributed,
    joinedAt: daysFromNow(-joinedDaysAgo),
    lastPaymentDate: lastPaymentDaysAgo === null ? null : daysFromNow(-lastPaymentDaysAgo),
  };
}

export const adminOverview: AdminOverview = {
  cooperativeName: "Unity Market Cooperative",
  membersCount: 42,
  activeCircles: 6,
  collectedThisMonth: 3480,
  reserveBuffers: 1240,
  monthlyCollections: months6.map((month, i) => ({ month, amount: collections[i] })),
  members: [
    adminMember("am-1", "Ada Nwosu", "AN", "New Dawn Traders", "Coordinator", "active", 240, 150, 2),
    adminMember("am-2", "Funke Adebayo", "FA", "Balogun Market Ajo", "Secretary", "active", 1250, 210, 2),
    adminMember("am-3", "Yusuf Bello", "YB", "Balogun Market Ajo", "Member", "late", 725, 180, 12),
    adminMember("am-4", "Amara Okafor", "AO", "Balogun Market Ajo", "Treasurer", "active", 415, 320, 3),
    adminMember("am-5", "Kemi Kolade", "KK", "Kolade Family Circle", "Secretary", "active", 900, 240, 8),
    adminMember("am-6", "Seyi Kolade", "SK", "Kolade Family Circle", "Member", "pending", 400, 230, 35),
    adminMember("am-7", "Tobi Adeyemi", "TA", "NYSC Friends Savings", "Member", "late", 180, 160, 18),
    adminMember("am-8", "Ngozi Umeh", "NU", "Balogun Market Ajo", "Member", "active", 850, 190, 1),
    adminMember("am-9", "Chinedu Eze", "CE", "Balogun Market Ajo", "Member", "active", 850, 175, 1),
    adminMember("am-10", "Rita Okafor", "RO", "New Dawn Traders", "Treasurer", "active", 520, 130, 3),
    adminMember("am-11", "Ifeanyi Okoro", "IO", "New Dawn Traders", "Member", "late", 120, 60, 14),
    adminMember("am-12", "Halima Sani", "HS", "Oyingbo Tailors Ajo", "Treasurer", "active", 980, 260, 4),
    adminMember("am-13", "Emeka Obi", "EO", "NYSC Friends Savings", "Member", "active", 300, 160, 4),
  ],
};
