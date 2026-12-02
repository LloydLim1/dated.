import {
  companionGoals,
  type CompanionActivity,
  type CompanionSummary,
} from "@/lib/companion";
import { philippineDate } from "@/lib/philippine-date.mjs";
import { db, row, rows } from "./db";

const goalOrder: CompanionActivity[] = [
  "save",
  "plan",
  "save",
  "memory",
  "save",
  "plan",
  "memory",
];

export function readCompanion(userId: string): CompanionSummary | null {
  const pet = row("SELECT * FROM companions WHERE user_id=?", userId);
  if (!pet) return null;
  const today = philippineDate();
  const todayUtc = Date.parse(today + "T00:00:00Z");
  const goal = goalOrder[new Date(todayUtc).getUTCDay()];
  const dates = Array.from({ length: 7 }, (_, index) =>
    new Date(todayUtc - (6 - index) * 86400000).toISOString().slice(0, 10),
  );
  const activity = rows(
    "SELECT day,kind,xp FROM companion_progress WHERE user_id=? AND day BETWEEN ? AND ?",
    userId,
    dates[0],
    today,
  );
  const total = row(
    "SELECT COALESCE(SUM(xp),0) AS xp FROM companion_progress WHERE user_id=?",
    userId,
  );
  return {
    nickname: String(pet.nickname),
    animate: Boolean(pet.animate),
    xp: Number(total?.xp ?? 0),
    today,
    goal,
    goalComplete: activity.some(
      (entry) => entry.day === today && entry.kind === goal,
    ),
    week: dates.map((date) => ({
      date,
      xp: activity.reduce(
        (sum, entry) => (entry.day === date ? sum + Number(entry.xp) : sum),
        0,
      ),
    })),
  };
}

// Called inside the transaction that persists the qualifying action.
export function recordCompanionActivity(
  userId: string,
  kind: CompanionActivity,
  source: string,
) {
  db.prepare(
    `
    INSERT INTO companion_progress(user_id,kind,source,day,xp)
    SELECT user_id,?,?,?,? FROM companions WHERE user_id=?
    ON CONFLICT DO NOTHING
  `,
  ).run(kind, source, philippineDate(), companionGoals[kind].xp, userId);
}

export function exportCompanion(userId: string) {
  return {
    profile:
      row(
      "SELECT nickname,animate,adopted_at FROM companions WHERE user_id=?",
        userId,
      ) ?? null,
    activity: rows(
      "SELECT kind,source,day,xp FROM companion_progress WHERE user_id=? ORDER BY day,kind",
      userId,
    ),
  };
}
import "server-only";
