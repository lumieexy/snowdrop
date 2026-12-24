// Snowdrop Learning data model. Access rules are checked in the functions (see lib.ts), not here.
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // One row for each account (auth.ts). role: owner (you), tutor, or student.
  users: defineTable({
    role: v.union(v.literal("owner"), v.literal("tutor"), v.literal("student")),
    displayName: v.optional(v.string()),
  }),

  // How a tutor signs in (auth.ts). nameKey is the email in one form, so two that look the same cannot both exist.
  logins: defineTable({
    userId: v.id("users"),
    username: v.string(),
    nameKey: v.string(),
    passwordHash: v.string(),
    triesLeft: v.optional(v.number()),
    triedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_name", ["nameKey"]),

  // A tutor's signed-in session on one device. token is the hash of the one in the browser's cookie.
  tutorSessions: defineTable({
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
  })
    .index("by_token", ["token"])
    .index("by_user", ["userId"]),

  // Students belong to one tutor. authUserId is the login the tutor creates for them.
  // A tutor's own lesson plan. Only that tutor sees it.
  lessonPlans: defineTable({
    tutorId: v.id("users"),
    title: v.string(),
    subject: v.string(),
    level: v.string(),
    minutes: v.number(),
    objectives: v.array(v.string()),
    steps: v.array(v.object({ minutes: v.number(), activity: v.string(), materials: v.string() })),
    exitCheck: v.string(),
    notes: v.string(),
    keyWords: v.optional(v.array(v.object({ term: v.string(), meaning: v.string() }))),
    updatedAt: v.optional(v.number()), // when the plan was last saved; a kept draft older than this is not used
  }).index("by_tutor", ["tutorId"]),

  // Students have their own login (username + password set by their tutor), separate from tutor accounts.
  students: defineTable({
    tutorId: v.id("users"),
    username: v.string(),
    displayName: v.string(),
    passwordHash: v.string(),
    // Wrong-password limit: tries since triesSince (see startSignIn).
    tries: v.optional(v.number()),
    triesSince: v.optional(v.number()),
  })
    .index("by_tutor", ["tutorId"])
    .index("by_username", ["username"]),

  // A student's signed-in session on one device. The token is random and only lives in the browser.
  studentSessions: defineTable({
    studentId: v.id("students"),
    token: v.string(),
    expiresAt: v.number(),
  })
    .index("by_token", ["token"])
    .index("by_student", ["studentId"]),

  // The lesson courses imported from the lesson files. Owner-only to read, except
  // the tutors the owner grants (courseAccess).
  courses: defineTable({
    key: v.string(),
    level: v.string(),
    subject: v.string(),
    group: v.string(),
    syllabus: v.string(),
    source: v.string(),
    note: v.string(),
    topicCount: v.number(),
  }).index("by_key", ["key"]),

  // One row per topic of a course. data holds the learn cards, examples and tutor notes.
  topics: defineTable({
    courseKey: v.string(),
    topicId: v.string(),
    order: v.number(),
    title: v.string(),
    data: v.any(),
  }).index("by_course", ["courseKey"]),

  // Practice questions. source "lesson" comes from the courses; source "tutor" is a question a tutor wrote.
  questions: defineTable({
    courseKey: v.optional(v.string()),
    topicId: v.optional(v.string()),
    source: v.union(v.literal("lesson"), v.literal("tutor")),
    tutorId: v.optional(v.id("users")),
    diff: v.string(),
    data: v.any(),
  })
    .index("by_source", ["source"])
    .index("by_course", ["courseKey"])
    .index("by_tutor", ["tutorId"]),

  // The owner's list of tutors who may see a course's lessons.
  courseAccess: defineTable({
    courseKey: v.string(),
    tutorId: v.id("users"),
  })
    .index("by_course", ["courseKey"])
    .index("by_tutor", ["tutorId"]),

  // The owner's grants: which tutors may see a lesson plan written by another tutor.
  // Feedback anyone can send from the toolkit page; only the owner reads it.
  feedback: defineTable({
    rating: v.number(),
    message: v.string(),
    name: v.string(),
    page: v.string(),
    role: v.string(),
  }),
  planAccess: defineTable({
    planId: v.id("lessonPlans"),
    tutorId: v.id("users"),
  })
    .index("by_plan", ["planId"])
    .index("by_tutor", ["tutorId"]),

  // Quizzes, worksheets, tests and homework a tutor builds.
  // settings: total questions, per-topic counts and difficulty.
  quizzes: defineTable({
    tutorId: v.id("users"),
    title: v.string(),
    kind: v.union(v.literal("quiz"), v.literal("worksheet"), v.literal("test"), v.literal("homework")),
    settings: v.any(),
    questions: v.any(),
  }).index("by_tutor", ["tutorId"]),

  // A quiz sent to one student. reveal: "instant" shows right/wrong at once; "after_review" waits for the tutor.
  assignments: defineTable({
    quizId: v.id("quizzes"),
    tutorId: v.id("users"),
    studentId: v.id("students"),
    dueAt: v.optional(v.number()),
    reveal: v.union(v.literal("instant"), v.literal("after_review")),
  })
    .index("by_student", ["studentId"])
    .index("by_tutor", ["tutorId"])
    .index("by_quiz", ["quizId"]),

  // Anonymous page counts for the owner: one row per day and page. No cookies, no IP, no user id.
  visits: defineTable({
    day: v.string(), // YYYY-MM-DD, Singapore time
    page: v.string(), // tool id, or "home"
    n: v.number(),
  }).index("by_day_page", ["day", "page"]),

  submissions: defineTable({
    assignmentId: v.id("assignments"),
    answers: v.any(),
    score: v.optional(v.number()),
    total: v.optional(v.number()),
    marks: v.optional(v.array(v.number())), // marks per question, so weak topics can be found
    feedback: v.optional(v.string()),
    reviewed: v.boolean(),
    submittedAt: v.number(),
  }).index("by_assignment", ["assignmentId"]),
  // A tutor's drawings on one lesson plan or topic. Written only when the tutor presses Save. slides: [{ n, strokes }] (shareRules.ts).
  slideDrawings: defineTable({
    tutorId: v.id("users"),
    lessonKey: v.string(),
    slides: v.any(),
    updatedAt: v.number(),
  }).index("by_tutor_key", ["tutorId", "lessonKey"]),
  // A read-only copy of a topic's slides and drawings, made when the tutor sends a link. Only the random token opens it.
  sharedLinks: defineTable({
    tutorId: v.id("users"),
    token: v.string(),
    title: v.string(),
    slides: v.any(),
    drawings: v.any(),
    createdAt: v.number(),
    expiresAt: v.number(),
    endedAt: v.optional(v.number()),
  })
    .index("by_token", ["token"])
    .index("by_tutor", ["tutorId"]),
});
