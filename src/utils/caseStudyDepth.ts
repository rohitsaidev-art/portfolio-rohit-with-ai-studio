import type { CaseStudyProject } from '../data/projects';
import type { TocChapter } from '../components/TableOfContents';
import { countWords, estimateReadMinutes } from './portfolio';
import {
  buildNarrationPartsSegment,
  type NarrationPartInput,
  type StructuredNarrationSegment,
} from './readAloud';

export type ReadingDepthMode = 'skim' | 'full';

export const FULL_CASE_STUDY_CHAPTERS: readonly TocChapter[] = [
  { id: 'overview', num: '01', label: 'Overview' },
  { id: 'challenge', num: '02', label: 'The Challenge' },
  { id: 'understanding', num: '03', label: 'Understanding' },
  { id: 'approach', num: '04', label: 'Design Approach' },
  { id: 'exploration', num: '05', label: 'Exploration' },
  { id: 'solution', num: '06', label: 'The Solution' },
  { id: 'reflections', num: '07', label: 'Reflections' },
] as const;

export const SKIM_CASE_STUDY_CHAPTERS: readonly TocChapter[] = [
  { id: 'overview', num: '01', label: 'Overview & Scope' },
  { id: 'challenge', num: '02', label: 'Problem & Context' },
  { id: 'exploration', num: '03', label: 'Key Decisions' },
  { id: 'solution', num: '04', label: 'Prototype & Visuals' },
] as const;

export function getCaseStudyChaptersForDepth(
  mode: ReadingDepthMode,
): readonly TocChapter[] {
  return mode === 'skim' ? SKIM_CASE_STUDY_CHAPTERS : FULL_CASE_STUDY_CHAPTERS;
}

/**
 * Estimates reading time for the concise 2-Min Skim view using only the
 * narrative blocks actually displayed in skim mode (honest word count).
 */
export function estimateSkimReadMinutes(project: CaseStudyProject): number {
  const finalIteration =
    project.exploration.iterations[project.exploration.iterations.length - 1];

  const blocks: string[] = [
    project.title,
    project.tagline,
    project.overview.tldr,
    project.overview.context,
    ...project.overview.deliverables,
    ...project.overview.focusAreas,
    project.challenge.heading,
    project.challenge.paragraphs[0] ?? '',
    project.challenge.highlightStatement,
    project.exploration.heading,
    ...(finalIteration ? [finalIteration.stage, finalIteration.decision] : []),
    ...project.approach.principles.map((p) => `${p.title} ${p.description}`),
    project.solution.heading,
    project.solution.intro,
    project.solution.prototypeTitle,
    project.solution.prototypeCaption,
    ...project.solution.highlights.map((h) => `${h.title} ${h.body}`),
  ];

  const words = countWords(blocks);
  return Math.max(1, estimateReadMinutes([words > 0 ? blocks.join(' ') : '']));
}

/**
 * Builds AudioPlayer narration segments synchronized 1:1 with the rendered prose
 * parts for each reading depth (2-Min Skim vs. Full Story) so scrubbing, live
 * sentence highlighting, and section jumps stay accurately aligned.
 */
export function buildCaseStudyNarrationSegments(
  project: CaseStudyProject,
  mode: ReadingDepthMode,
): StructuredNarrationSegment[] {
  if (mode === 'skim') {
    const finalIteration =
      project.exploration.iterations[project.exploration.iterations.length - 1];

    const challengeParts: NarrationPartInput[] = [
      { key: 'heading', text: project.challenge.heading },
    ];
    if (project.challenge.paragraphs[0]) {
      challengeParts.push({ key: 'p-0', text: project.challenge.paragraphs[0] });
    }
    challengeParts.push({
      key: 'highlight',
      text: project.challenge.highlightStatement,
    });

    const explorationParts: NarrationPartInput[] = [
      { key: 'heading', text: project.exploration.heading },
    ];
    project.approach.principles.forEach((p, idx) => {
      explorationParts.push(
        { key: `principle-title-${idx}`, text: p.title },
        { key: `principle-desc-${idx}`, text: p.description },
      );
    });
    if (finalIteration) {
      explorationParts.push({
        key: 'final-decision',
        text: finalIteration.decision,
      });
    }

    const solutionParts: NarrationPartInput[] = [
      { key: 'heading', text: project.solution.heading },
      { key: 'intro', text: project.solution.intro },
      { key: 'prototype-title', text: project.solution.prototypeTitle },
      { key: 'prototype-caption', text: project.solution.prototypeCaption },
    ];
    project.solution.highlights.forEach((h, idx) => {
      solutionParts.push(
        { key: `highlight-title-${idx}`, text: h.title },
        { key: `highlight-body-${idx}`, text: h.body },
      );
    });

    return [
      buildNarrationPartsSegment({
        id: 'overview',
        num: '01',
        title: 'Overview & Scope',
        parts: [
          { key: 'tldr', text: project.overview.tldr },
          { key: 'context', text: project.overview.context },
        ],
      }),
      buildNarrationPartsSegment({
        id: 'challenge',
        num: '02',
        title: 'Problem & Context',
        parts: challengeParts,
      }),
      buildNarrationPartsSegment({
        id: 'exploration',
        num: '03',
        title: 'Key Decisions',
        parts: explorationParts,
      }),
      buildNarrationPartsSegment({
        id: 'solution',
        num: '04',
        title: 'Prototype & Visuals',
        parts: solutionParts,
      }),
    ];
  }

  const challengeParts: NarrationPartInput[] = [
    { key: 'heading', text: project.challenge.heading },
    ...project.challenge.paragraphs.map((text, idx) => ({
      key: `p-${idx}`,
      text,
    })),
    { key: 'highlight', text: project.challenge.highlightStatement },
  ];

  const understandingParts: NarrationPartInput[] = [
    { key: 'heading', text: project.understanding.heading },
    { key: 'intro', text: project.understanding.intro },
  ];
  project.understanding.insights.forEach((insight, idx) => {
    understandingParts.push(
      { key: `insight-title-${idx}`, text: insight.title },
      { key: `insight-detail-${idx}`, text: insight.detail },
    );
  });

  const approachParts: NarrationPartInput[] = [
    { key: 'heading', text: project.approach.heading },
    ...project.approach.paragraphs.map((text, idx) => ({
      key: `p-${idx}`,
      text,
    })),
  ];
  project.approach.principles.forEach((principle, idx) => {
    approachParts.push(
      { key: `principle-title-${idx}`, text: principle.title },
      { key: `principle-desc-${idx}`, text: principle.description },
    );
  });

  const explorationParts: NarrationPartInput[] = [
    { key: 'heading', text: project.exploration.heading },
    { key: 'intro', text: project.exploration.intro },
  ];
  project.exploration.iterations.forEach((iter, idx) => {
    explorationParts.push(
      { key: `iter-summary-${idx}`, text: iter.summary },
      { key: `iter-decision-${idx}`, text: iter.decision },
    );
  });

  const solutionParts: NarrationPartInput[] = [
    { key: 'heading', text: project.solution.heading },
    { key: 'intro', text: project.solution.intro },
    { key: 'prototype-title', text: project.solution.prototypeTitle },
    { key: 'prototype-caption', text: project.solution.prototypeCaption },
  ];
  project.solution.highlights.forEach((h, idx) => {
    solutionParts.push(
      { key: `highlight-title-${idx}`, text: h.title },
      { key: `highlight-body-${idx}`, text: h.body },
    );
  });

  const reflectionParts: NarrationPartInput[] = [
    { key: 'heading', text: project.reflections.heading },
    { key: 'summary', text: project.reflections.summary },
    ...project.reflections.learnings.map((text, idx) => ({
      key: `learning-${idx}`,
      text,
    })),
    { key: 'next', text: project.reflections.nextDirections },
  ];

  return [
    buildNarrationPartsSegment({
      id: 'overview',
      num: '01',
      title: 'Overview',
      parts: [
        { key: 'tldr', text: project.overview.tldr },
        { key: 'context', text: project.overview.context },
      ],
    }),
    buildNarrationPartsSegment({
      id: 'challenge',
      num: '02',
      title: 'The Challenge',
      parts: challengeParts,
    }),
    buildNarrationPartsSegment({
      id: 'understanding',
      num: '03',
      title: 'Understanding',
      parts: understandingParts,
    }),
    buildNarrationPartsSegment({
      id: 'approach',
      num: '04',
      title: 'Design Approach',
      parts: approachParts,
    }),
    buildNarrationPartsSegment({
      id: 'exploration',
      num: '05',
      title: 'Exploration',
      parts: explorationParts,
    }),
    buildNarrationPartsSegment({
      id: 'solution',
      num: '06',
      title: 'The Solution',
      parts: solutionParts,
    }),
    buildNarrationPartsSegment({
      id: 'reflections',
      num: '07',
      title: 'Reflections',
      parts: reflectionParts,
    }),
  ];
}
