export const PROJECT_CODES = new Set([
  'A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08',
  'B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'B07', 'B08', 'B09'
]);

export const MODALITIES = {
  'scrna-seq': 'scRNA-seq',
  'bulk-rna-seq': 'Bulk RNA-seq',
  'spatial': 'Spatial transcriptomics',
  'proteomics': 'Proteomics',
  'flow-cytometry': 'Flow cytometry',
  'imaging': 'Imaging',
  'other': 'Other'
};

export const PLATFORMS = {
  'intrac-kb': 'InTraC Knowledge Base',
  'core-hpc': 'CORE HPC cluster',
  'lrz': 'LRZ infrastructure',
  'local': 'Local or own infrastructure',
  'unsure': 'Not sure yet'
};

export const AVAILABILITY = {
  'asap': 'As soon as possible',
  '1-month': 'Within one month',
  '1-3-months': 'In one to three months',
  'later': 'Later than three months'
};

export const MEETING = {
  'online': 'Online',
  'munich': 'Munich',
  'mainz': 'Mainz',
  'wuerzburg': 'Würzburg',
  'berlin': 'Berlin'
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_WORDS = 3;
const MAX_WORDS = 150;

function text(value) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(value) {
  const trimmed = text(value);
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function validateSubmission(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const fields = {};

  const values = {
    name: text(source.name),
    email: text(source.email).toLowerCase(),
    project: text(source.project),
    pis: text(source.pis),
    platform: text(source.platform),
    question: text(source.question),
    availability: text(source.availability),
    meeting: text(source.meeting),
    website: text(source.website),
    consent: source.consent === true
  };

  const modalities = Array.isArray(source.modalities)
    ? source.modalities.filter((item) => typeof item === 'string').map((item) => text(item))
    : [];
  values.modalities = [...new Set(modalities)];

  if (values.name.length < 2) fields.name = 'Please enter your name.';
  if (values.name.length > 120) fields.name = 'Please use at most 120 characters for your name.';
  if (!EMAIL_RE.test(values.email) || values.email.length > 200) {
    fields.email = 'Please enter a valid email address.';
  }
  if (values.project !== 'other' && !PROJECT_CODES.has(values.project)) {
    fields.project = 'Please select a project.';
  }
  if (values.pis.length > 300) fields.pis = 'Please use at most 300 characters for the PIs.';
  if (values.modalities.length === 0) {
    fields.modalities = 'Please select at least one data modality.';
  } else if (!values.modalities.every((item) => Object.hasOwn(MODALITIES, item))) {
    fields.modalities = 'Please select a valid data modality.';
  }
  if (!Object.hasOwn(PLATFORMS, values.platform)) {
    fields.platform = 'Please select an analysis platform.';
  }

  const words = countWords(values.question);
  if (words < MIN_WORDS) {
    fields.question = 'Please describe your request in at least three words.';
  } else if (words > MAX_WORDS) {
    fields.question = `Please keep the request to ${MAX_WORDS} words or fewer.`;
  }

  if (!Object.hasOwn(AVAILABILITY, values.availability)) {
    fields.availability = 'Please select your availability.';
  }
  if (!Object.hasOwn(MEETING, values.meeting)) {
    fields.meeting = 'Please select a meeting location.';
  }
  if (!values.consent) {
    fields.consent = 'Please agree to the storage of your request.';
  }

  return { ok: Object.keys(fields).length === 0, values, fields };
}

export function escapeIssueText(value) {
  return String(value == null ? '' : value)
    .replace(/\\/g, '\\\\')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/`/g, '\\`')
    .replace(/@/g, '@\u200B')
    .replace(/#(?=\d)/g, '#\u200B')
    .replace(/\|/g, '\\|');
}

function sanitizeTitle(value, maxLength) {
  const cleaned = text(value)
    .replace(/@/g, '@\u200B')
    .replace(/#(?=\d)/g, '#\u200B');
  return cleaned.length > maxLength ? cleaned.slice(0, maxLength - 1).trim() + '…' : cleaned;
}

function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  return safeDate.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC');
}

export function buildIssue(values, meta = {}) {
  const id = meta.id || crypto.randomUUID();
  const project = values.project === 'other' ? 'Other project' : values.project;
  const modalities = values.modalities.map((item) => MODALITIES[item] || item);
  const summary = sanitizeTitle(values.question, 72);
  const title = sanitizeTitle(`Consulting ${project} — ${summary}`, 120);

  const lines = [
    '### Consulting request',
    '',
    `- **Request ID:** \`${id}\``,
    `- **Submitted:** ${formatDate(meta.now)}`,
    `- **Source:** ${meta.site || 'https://intrac-crc1784.github.io/consulting/'}`,
    `- **Name:** ${escapeIssueText(values.name)}`,
    `- **Email:** ${escapeIssueText(values.email)}`,
    `- **Project:** ${escapeIssueText(project)}`,
    `- **PIs involved:** ${values.pis ? escapeIssueText(values.pis) : 'Not specified'}`,
    `- **Data modality:** ${escapeIssueText(modalities.join(', '))}`,
    `- **Analysis platform:** ${escapeIssueText(PLATFORMS[values.platform] || values.platform)}`,
    `- **Availability:** ${escapeIssueText(AVAILABILITY[values.availability] || values.availability)}`,
    `- **Preferred meeting:** ${escapeIssueText(MEETING[values.meeting] || values.meeting)}`,
    '',
    '### Research question',
    '',
    `> ${escapeIssueText(values.question)}`,
    '',
    '---',
    '<sub>Submitted via the InTraC consulting form. The submitter consented to storing this request in a private repository.</sub>'
  ];

  return {
    id,
    title,
    body: lines.join('\n'),
    labels: meta.labels || ['consulting']
  };
}
