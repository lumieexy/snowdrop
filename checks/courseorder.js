// Checks for tutor-app/courseOrder.ts (lesson list grouping): node runs the TypeScript file directly. Synthetic data only.
const assert = require('assert');
const { familyOf, levelRank, groupCourses } = require('../tutor-app/courseOrder.ts');

// Subjects land in the right family, case-ignored.
assert.equal(familyOf('Biology'), 'Science');
assert.equal(familyOf('Combined Science'), 'Science');
assert.equal(familyOf('CHEMISTRY'), 'Science');
assert.equal(familyOf('E Maths'), 'Maths');
assert.equal(familyOf('Additional Mathematics'), 'Maths');
assert.equal(familyOf('english'), 'English');
assert.equal(familyOf('Chinese'), 'Chinese');
assert.equal(familyOf('Geography'), 'Geography');
assert.equal(familyOf('Computing'), 'Computing');
assert.equal(familyOf('Art'), 'Other');

// Level order: P1 to P6, Sec 1, Sec 1 and 2, Sec 2 to 4, JC1, JC2; anything else last.
const levels = ['JC2', 'Sec 2', 'Sec 1 and 2', 'P6', 'Sec 1', 'JC1', 'P1', 'Sec 4', 'Mystery'];
assert.deepStrictEqual([...levels].sort((a, b) => levelRank(a) - levelRank(b)), ['P1', 'P6', 'Sec 1', 'Sec 1 and 2', 'Sec 2', 'Sec 4', 'JC1', 'JC2', 'Mystery']);

// Families come in order, empty ones left out, and each family is sorted by level then subject.
const grouped = groupCourses([
  { key: 'a', subject: 'Geography', level: 'Sec 1' },
  { key: 'b', subject: 'Maths', level: 'Sec 2' },
  { key: 'c', subject: 'Biology', level: 'JC1' },
  { key: 'd', subject: 'Biology', level: 'Sec 1' },
  { key: 'e', subject: 'Art', level: 'P1' },
  { key: 'f', subject: 'Science', level: 'Sec 1' },
  { key: 'g', subject: 'Maths', level: 'Sec 1' },
]);
assert.deepStrictEqual(grouped.map(x => x.family), ['Science', 'Maths', 'Geography', 'Other']);
assert.deepStrictEqual(grouped[0].courses.map(c => c.key), ['d', 'f', 'c'], 'Sec 1 Biology and Science, then JC1');
assert.deepStrictEqual(grouped[1].courses.map(c => c.key), ['g', 'b']);
assert.deepStrictEqual(grouped[3].courses.map(c => c.key), ['e']);

// Ties in level are broken by group, then subject.
const tie = groupCourses([
  { key: 'x', subject: 'Chinese', level: 'P5', group: 'Chinese' },
  { key: 'y', subject: 'English', level: 'P5', group: 'English' },
  { key: 'z', subject: 'Chinese', level: 'P5', group: 'Chinese (G1)' },
]);
assert.deepStrictEqual(tie.map(x => x.family), ['English', 'Chinese'], 'English comes before Chinese');
assert.deepStrictEqual(tie.find(x => x.family === 'Chinese').courses.map(c => c.key), ['x', 'z'], 'same level: group breaks the tie');

// The two new P4 courses: Maths and Science, each in its own family.
{
  const p4 = groupCourses([
    { subject: 'Lumi Monday Tuition: P4 Maths', level: 'P4' },
    { subject: 'Lumi Monday Tuition: P4 Science', level: 'P4' },
  ]);
  assert.deepStrictEqual(p4.map((f) => f.family), ['Science', 'Maths'], 'families follow FAMILIES order: Science, then Maths');
  assert.deepStrictEqual(p4.map((f) => f.courses[0].subject), ['Lumi Monday Tuition: P4 Science', 'Lumi Monday Tuition: P4 Maths']);
}
