import { describe, expect, it } from "vitest";
import { ComplaintStatus } from "@prisma/client";

const allowedTransitions: Record<ComplaintStatus, ComplaintStatus[]> = {
  OPEN: [ComplaintStatus.IN_PROGRESS],
  IN_PROGRESS: [ComplaintStatus.RESOLVED],
  RESOLVED: []
};

function canTransition(from: ComplaintStatus, to: ComplaintStatus) {
  return allowedTransitions[from].includes(to);
}

function isOverdue(createdAt: Date, status: ComplaintStatus, thresholdDays: number, now = new Date()) {
  return status !== ComplaintStatus.RESOLVED && now.getTime() - createdAt.getTime() > thresholdDays * 24 * 60 * 60 * 1000;
}

describe("complaint lifecycle", () => {
  it("allows strict forward transitions", () => {
    expect(canTransition(ComplaintStatus.OPEN, ComplaintStatus.IN_PROGRESS)).toBe(true);
    expect(canTransition(ComplaintStatus.IN_PROGRESS, ComplaintStatus.RESOLVED)).toBe(true);
  });

  it("rejects invalid transitions", () => {
    expect(canTransition(ComplaintStatus.OPEN, ComplaintStatus.RESOLVED)).toBe(false);
    expect(canTransition(ComplaintStatus.RESOLVED, ComplaintStatus.OPEN)).toBe(false);
  });
});

describe("overdue rules", () => {
  it("marks unresolved complaints beyond threshold overdue", () => {
    const now = new Date("2026-08-23T00:00:00Z");
    const created = new Date("2026-08-18T00:00:00Z");
    expect(isOverdue(created, ComplaintStatus.OPEN, 3, now)).toBe(true);
  });

  it("never marks resolved complaints overdue", () => {
    const now = new Date("2026-08-23T00:00:00Z");
    const created = new Date("2026-08-01T00:00:00Z");
    expect(isOverdue(created, ComplaintStatus.RESOLVED, 3, now)).toBe(false);
  });
});

describe("notice sorting", () => {
  it("pins important notices first", () => {
    const notices = [{ isImportant: false }, { isImportant: true }];
    notices.sort((a, b) => Number(b.isImportant) - Number(a.isImportant));
    expect(notices[0].isImportant).toBe(true);
  });
});
