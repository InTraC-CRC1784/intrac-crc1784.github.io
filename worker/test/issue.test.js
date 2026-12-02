import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIssue, countWords, escapeIssueText, validateSubmission } from '../src/issue.js';

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.org',
  project: 'A01',
  pis: 'Dr. Joachim Pircher',
  modalities: ['scrna-seq', 'spatial'],
  platform: 'intrac-kb',
  question: 'We have a single-cell dataset from murine thrombi and want to compare myeloid subsets between two conditions.',
  availability: '1-month',
  meeting: 'munich',
  consent: true
};

test('accepts a valid submission', () => {
  const result = validateSubmission(valid);
  assert.equal(result.ok, true);
  assert.deepEqual(result.fields, {});
  assert.equal(result.values.email, 'ada@example.org');
  assert.deepEqual(result.values.modalities, ['scrna-seq', 'spatial']);
});

test('requires a real email address', () => {
  const result = validateSubmission({ ...valid, email: 'not-an-email' });
  assert.equal(result.ok, false);
  assert.match(result.fields.email, /valid email/);
});

test('accepts the LRZ platform', () => {
  const result = validateSubmission({ ...valid, platform: 'lrz' });
  assert.equal(result.ok, true);
});

test('does not accept Z projects as requestable', () => {
  const result = validateSubmission({ ...valid, project: 'Z01' });
  assert.equal(result.ok, false);
  assert.ok(result.fields.project);
});

test('requires at least one modality and rejects unknown ones', () => {
  assert.match(validateSubmission({ ...valid, modalities: [] }).fields.modalities, /at least one/);
  assert.match(validateSubmission({ ...valid, modalities: ['unknown'] }).fields.modalities, /valid/);
});

test('rejects unknown project, platform, availability and meeting', () => {
  const result = validateSubmission({
    ...valid,
    project: 'X99',
    platform: 'cluster',
    availability: 'tomorrow',
    meeting: 'hamburg'
  });
  assert.equal(result.ok, false);
  assert.ok(result.fields.project);
  assert.ok(result.fields.platform);
  assert.ok(result.fields.availability);
  assert.ok(result.fields.meeting);
});

test('enforces the 150 word limit', () => {
  const question = Array.from({ length: 151 }, () => 'word').join(' ');
  const result = validateSubmission({ ...valid, question });
  assert.equal(countWords(question), 151);
  assert.match(result.fields.question, /150 words/);
});

test('requires consent', () => {
  const result = validateSubmission({ ...valid, consent: false });
  assert.equal(result.ok, false);
  assert.ok(result.fields.consent);
});

test('escapes mentions, html and markdown links in issue text', () => {
  const escaped = escapeIssueText('@team <script> [click](https://evil.example) `x` #123');
  assert.ok(!escaped.includes('@team'));
  assert.ok(escaped.includes('&lt;script&gt;'));
  assert.ok(escaped.includes('\\[click\\]'));
  assert.ok(escaped.includes('#\u200B123'));
});

test('builds an issue with all fields and a bounded title', () => {
  const values = validateSubmission(valid).values;
  const issue = buildIssue(values, { id: 'test-id', now: '2026-11-20T10:00:00Z' });
  assert.ok(issue.title.startsWith('Consulting A01'));
  assert.ok(issue.title.length <= 120);
  assert.ok(issue.body.includes('test-id'));
  assert.ok(issue.body.includes('Ada Lovelace'));
  assert.ok(issue.body.includes('scRNA-seq, Spatial transcriptomics'));
  assert.ok(issue.body.includes('InTraC Knowledge Base'));
  assert.ok(!issue.body.includes('@team'));
});
