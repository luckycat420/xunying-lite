import test from 'node:test';
import assert from 'node:assert/strict';
import { examples, profiles } from './demo-data.js';
import { parseJob, rankProfiles, vocabulary } from './search.js';

test('default JD extracts required and preferred skills from labels', () => {
  const terms = parseJob(examples[0].text);
  assert.deepEqual(terms.filter(t => t.type === 'required').map(t => t.skill).sort(), ['FastAPI', 'Python', 'RAG']);
  assert.deepEqual(terms.filter(t => t.type === 'preferred').map(t => t.skill).sort(), ['Docker', '检索评估']);
  assert.ok(terms.every(t => t.snippet.length > 0));
});

test('parser recognizes explicit headings and aliases, with section precedence', () => {
  const terms = parseJob('Responsibilities:\nUse React for reporting.\nRequired:\nREACT.js and Ｐｙｔｈｏｎ\nPreferred:\na11y; PySpark');
  assert.deepEqual(terms.map(t => [t.skill, t.type]), [['React', 'required'], ['Python', 'required'], ['无障碍', 'preferred'], ['Spark', 'preferred']]);
});

test('ambiguous action words and explicit negation do not become requirements', () => {
  const terms = parseJob('Experience with proactive collaboration. Diagram. Tags. JavaScript.\n任职要求：无需 Docker。');
  assert.deepEqual(terms.map(t => [t.skill, t.type]), [['Docker', 'context']]);
});

test('a comma followed by a contrast marker separates criteria', () => {
  const terms = parseJob('任职要求：必须掌握 Python、SQL，但不要求 Docker。');
  assert.deepEqual(Object.fromEntries(terms.map(t => [t.skill, t.type])), { Python: 'required', SQL: 'required', Docker: 'context' });
});

test('ranking traces matched and missing terms and omits zero matches', () => {
  const matches = rankProfiles(profiles, parseJob(examples[0].text));
  assert.equal(matches[0].id, 'XY-014');
  assert.equal(matches[0].score, 1);
  assert.equal(matches[1].id, 'XY-028');
  assert.equal(matches[1].score, 0.9);
  assert.deepEqual(matches.find(p => p.id === 'XY-036').requiredMissing, ['FastAPI']);
  assert.ok(!matches.some(p => p.id === 'XY-042'));
});

test('one category receives all weight, unclassified terms receive none', () => {
  assert.equal(rankProfiles(profiles, [{ skill: 'React', type: 'preferred' }])[0].score, 1);
  assert.deepEqual(rankProfiles(profiles, [{ skill: 'React', type: 'context' }]), []);
  assert.deepEqual(rankProfiles(profiles, []), []);
});

test('fixtures use distinct IDs and supported evidence tags', () => {
  const skills = new Set(vocabulary.map(row => row[0]));
  assert.equal(new Set(profiles.map(profile => profile.id)).size, profiles.length);
  for (const profile of profiles) {
    assert.ok(profile.evidence.length > 0);
    assert.ok(profile.evidence.every(evidence => evidence.excerpt && evidence.title && evidence.skills.every(skill => skills.has(skill))));
  }
});
