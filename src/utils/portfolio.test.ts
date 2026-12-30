import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PROJECTS } from '../data/projects';
import { JOURNAL_NOTES, NOTE_TOPICS } from '../data/notes';
import { SITE_CONFIG } from '../data/site';
import {
  STALLSYNC_V2_ASSETS,
  STALLSYNC_V2_META,
} from '../data/stallsyncBrandV2';
import {
  checkFrameEdgeCoverage,
  computeCoverSize,
  pointerDeltaToFrameOffset,
} from './matchCut';
import { encodeAnimatedGif } from './gifEncoder';
import {
  VERIFIED_TESTIMONIALS,
  getVerifiedTestimonials,
} from '../data/testimonials';
import {
  STUDIO_NAV_GROUPS,
  getAllStudioDestinations,
  getPrimaryNavItems,
  getStudioDestination,
} from './studioNavigation';
import {
  COLOR_TOKENS,
  EDITORIAL_MEASURES,
  ELEVATION_LEVELS,
  FONT_FAMILIES,
  FOUNDATION_GAPS,
  LAYOUT_TOKENS,
  RADIUS_SCALE,
  RESPONSIVE_BREAKPOINTS,
  SPACING_SCALE,
  TYPOGRAPHY_STYLES,
  computeTypeSizeAtViewport,
  evaluateContrastPair,
  getGapsByDomain,
  getTokenValueForMatrix,
} from './foundationsCatalog';
import {
  COMPONENT_CATEGORIES,
  COMPONENT_LIBRARY_ITEMS,
  EXCLUDED_COMPONENTS,
  filterComponentLibraryItems,
  getComponentCountsByCategory,
} from './componentLibraryCatalog';
import {
  ARCHITECTURAL_ARCS,
  ARCHITECTURAL_DATUM_LINES,
  ARCHITECTURAL_NODES,
  ARCHITECTURAL_SWAP_AT_MS,
  ARCHITECTURAL_TOTAL_DURATION_MS,
  ARCHITECTURAL_TRANSITION_PHASES,
  computeArchitecturalOverlayOpacity,
  computeArchitecturalWordmarkOpacity,
  computeStrokeScrubOffset,
  getArchitecturalPhaseAtElapsed,
  scaleTransitionMs,
} from './architecturalTransition';
import {
  DEFAULT_PRELOADER_CONFIG,
  GREETING_WHEEL_WORDS,
  PRELOADER_EASINGS,
  PRELOADER_VARIANTS,
  computeGreetingSlotStyle,
  computeGreetingWheelState,
  computePreloaderFrameState,
  evaluateCubicBezier,
  normalizePreloaderConfig,
  registerRoutePreloader,
  startPreloaderWarmup,
} from './preloaderCoordinator';
import {
  ICON_DESIGN_SPECS,
  ICON_SIZE_SCALE,
  INTERACTION_PATTERNS_CATALOG,
  INTERACTION_STATES_REFERENCE,
  MATERIAL_PERFORMANCE_GUIDANCE,
  MATERIAL_SYSTEM_MATRIX,
  MOTION_LAYERS,
  MOTION_PLAYGROUND_SPECIMENS,
  MOTION_VOCABULARY,
  SOUND_POLICY_SPECS,
  generateEffectTrackCss,
} from './behaviourCatalog';
import {
  EXPERIMENT_CATEGORIES,
  EXPERIMENT_STATUSES,
  captureExperimentSnapshot,
  createExperiment,
  createSeedExperiments,
  deleteExperiment,
  diffExperimentSnapshots,
  duplicateExperiment,
  linkExperimentToDecision,
  mergeImportedExperiments,
  parseImportedExperimentsJson,
  restoreExperimentSnapshot,
  serializeExperimentsJson,
  updateExperiment,
} from './experimentsStore';
import {
  DOCUMENTATION_HUB_INDEX,
  PAGE_TEMPLATES_CATALOG,
  PATTERN_LIBRARY_ITEMS,
  searchDocumentationHub,
} from './studioLibraryCatalog';
import {
  isFloatingAudioDockVisible,
  isMobileReadingBarVisible,
  resetFloatingAudioDockForTest,
  setFloatingAudioDockActive,
  setMobileReadingBarActive,
} from './floatingDock';
import {
  collectCaseStudyNarrativeBlocks,
  countWords,
  estimateReadMinutes,
  filterNotesByTopic,
  filterProjects,
  getAdjacentProjects,
  getCaseStudyMetrics,
  getNoteBySlug,
  getNoteMetrics,
  getNoteTopicCounts,
  getProjectBySlug,
  getProjectFilterCounts,
  getRelatedNotes,
  getRelatedProjects,
  hasProjectCredits,
  parseRoute,
  queryProjects,
  validateContactForm,
} from './portfolio';
import {
  buildNarrationPartsSegment,
  buildNarrationTimeline,
  buildTimelineSentences,
  buildWaveformProfile,
  clampAudioTime,
  computeCalibratedSpeechParams,
  DEFAULT_SPEECH_TUNING,
  detectVoiceProvider,
  formatAudioTime,
  prepareTextForSpeech,
  rankSpeechVoices,
  resolvePositionAtTime,
  resolveRatioForSentence,
  resolveSentenceAtRatio,
  resolveSentencePositionAtTime,
  skipAudioTime,
  splitIntoSpeechChunks,
  splitSegmentIntoSentences,
  splitTextIntoSentences,
} from './readAloud';
import {
  computeScrollTargetTop,
  resolveActiveSectionId,
  resolveScrollBehavior,
} from './scroll';
import {
  DEFAULT_TOP_MESH_CONFIG,
  TOP_MESH_PRESETS,
  hexToRgba,
  normalizeTopMeshConfig,
} from './topMeshConfig';
import {
  CLOUD_ATLAS_PRESETS,
  DEFAULT_CLOUD_ATLAS_CONFIG,
  getCloudAtlasPresetConfig,
  hexToNormalizedRgb,
  normalizeCloudAtlasConfig,
} from './cloudAtlasConfig';
import {
  isSoundEnabled,
  resetSoundStateForTest,
  setSoundEnabled,
  subscribeSoundPreference,
  toggleSoundEnabled,
} from './soundEngine';
import {
  getAppearanceMode,
  getResolvedTheme,
  parseAppearanceMode,
  resetAppearanceStateForTest,
  resolveAppearanceTheme,
  setAppearanceMode,
  subscribeAppearance,
} from './appearance';
import {
  EFFECT_TRACKS,
  createDefaultEffectsConfig,
  generateTokenPromotionMarkdown,
  parseImportedDecisionLogJson,
  promoteApprovedDecisions,
  serializeDecisionLogJson,
  upsertDecisionEntry,
} from './workshopStore';
import {
  buildCaseStudyNarrationSegments,
  estimateSkimReadMinutes,
  getCaseStudyChaptersForDepth,
} from './caseStudyDepth';
import {
  dismissToast,
  getActiveToast,
  resetToastForTest,
  showToast,
  subscribeToast,
} from './toast';
import {
  buildPublicCommandPaletteItems,
  searchCommandPaletteItems,
} from './commandPalette';
import {
  getReaderPreferences,
  resetReaderPreferencesForTest,
  setFocusReading,
  setReaderTextSize,
  subscribeReaderPreferences,
  toggleFocusReading,
} from './readerPreferences';
import {
  formatHyderabadTime,
  getHyderabadClockAngles,
  getHyderabadClockSnapshot,
  getHyderabadWackyDetails,
  getHyderabadWackyStatus,
} from './localTime';
import { auditThemeContrast, contrastRatio } from './a11yContrast';
import { resolveRouteSeo } from './seo';
import { getAnalyticsConfig, isAnalyticsPathAllowed } from './analytics';

const SAMPLE_PROJECTS = [
  { slug: 'stallsync', title: 'StallSync', filterGroup: 'saas' as const },
  { slug: 'music-discovery-pwa', title: 'Music Discovery PWA', filterGroup: 'mobile-app' as const },
  { slug: 'precognition-labs', title: 'Precognition Labs', filterGroup: 'web-design' as const },
];

test('P0.1: parseRoute retires public /toc-lab and /icons and resolves /design-system as a first-class route', () => {
  assert.deepEqual(parseRoute('/'), { page: 'home' });
  assert.deepEqual(parseRoute('/work'), { page: 'work' });
  assert.deepEqual(parseRoute('/work/'), { page: 'work' });
  assert.deepEqual(parseRoute('/about'), { page: 'about' });
  assert.deepEqual(parseRoute('/contact/'), { page: 'contact' });
  assert.deepEqual(parseRoute('/work/stallsync'), { page: 'case-study', slug: 'stallsync' });
  assert.deepEqual(parseRoute('/work/Curse-of-the-Mudradhaar/'), {
    page: 'case-study',
    slug: 'curse-of-the-mudradhaar',
  });

  // Retired legacy public routes fall back to Home
  assert.deepEqual(parseRoute('/toc-lab'), { page: 'home' });
  assert.deepEqual(parseRoute('/toc/'), { page: 'home' });
  assert.deepEqual(parseRoute('/icons'), { page: 'home' });
  assert.deepEqual(parseRoute('/icon-lab/'), { page: 'home' });

  // /design-system and all sub-routes resolve unconditionally as first-class application routes
  assert.deepEqual(parseRoute('/design-system'), {
    page: 'design-system',
    section: 'overview',
  });
  assert.deepEqual(parseRoute('/design-system/foundations'), {
    page: 'design-system',
    section: 'colour-themes',
  });
  assert.deepEqual(parseRoute('/design-system/components'), {
    page: 'design-system',
    section: 'components',
  });
  assert.deepEqual(parseRoute('/design-system/motion'), {
    page: 'design-system',
    section: 'motion',
  });
  assert.deepEqual(parseRoute('/design-system/icons'), {
    page: 'design-system',
    section: 'icons-sound',
  });
  assert.deepEqual(parseRoute('/design-system/effects'), {
    page: 'design-system',
    section: 'effects',
  });
  assert.deepEqual(parseRoute('/design-system/toc-lab/'), {
    page: 'design-system',
    section: 'toc-lab',
  });
  assert.deepEqual(parseRoute('/design-system/decisions'), {
    page: 'design-system',
    section: 'decisions',
  });

  // Unknown paths fall back to Home
  assert.deepEqual(parseRoute('/unknown/path'), { page: 'home' });
});

test('P0.2: UI sound engine defaults to enabled and notifies reactive subscribers synchronously', () => {
  resetSoundStateForTest(true);
  assert.equal(isSoundEnabled(), true);

  let notifications = 0;
  const unsubscribe = subscribeSoundPreference(() => {
    notifications += 1;
  });

  setSoundEnabled(false);
  assert.equal(isSoundEnabled(), false);
  assert.equal(notifications, 1);

  // Calling with same value does not double-notify
  setSoundEnabled(false);
  assert.equal(notifications, 1);

  const toggled = toggleSoundEnabled();
  assert.equal(toggled, true);
  assert.equal(isSoundEnabled(), true);
  assert.equal(notifications, 2);

  unsubscribe();
  setSoundEnabled(false);
  assert.equal(notifications, 2);

  // Restore default state
  resetSoundStateForTest(true);
});

test('P0.3: filterProjects and getProjectFilterCounts return accurate live counts across all real projects', () => {
  assert.equal(filterProjects(SAMPLE_PROJECTS, 'all').length, 3);
  const mobile = filterProjects(SAMPLE_PROJECTS, 'mobile-app');
  assert.equal(mobile.length, 1);
  assert.equal(mobile[0].slug, 'music-discovery-pwa');
  assert.equal(filterProjects(SAMPLE_PROJECTS, 'web-design')[0].slug, 'precognition-labs');

  const counts = getProjectFilterCounts(PROJECTS);
  assert.equal(counts.all, PROJECTS.length);
  assert.equal(
    counts['web-design'] + counts.saas + counts['mobile-app'] + counts['brand-identity'],
    PROJECTS.length,
  );
  assert.equal(counts['web-design'], filterProjects(PROJECTS, 'web-design').length);
  assert.equal(counts.saas, filterProjects(PROJECTS, 'saas').length);
  assert.equal(counts['mobile-app'], filterProjects(PROJECTS, 'mobile-app').length);
  assert.equal(counts['brand-identity'], filterProjects(PROJECTS, 'brand-identity').length);
});

test('P0.3: reading time and artifact counts reflect all 7 chapters without omitting content or inflating numbers', () => {
  assert.equal(estimateReadMinutes([]), 0);
  assert.equal(estimateReadMinutes(['Short introduction paragraph.']), 1);
  const longText = Array.from({ length: 650 }, () => 'design').join(' ');
  assert.equal(estimateReadMinutes([longText]), 4);

  for (const project of PROJECTS) {
    const fullBlocks = collectCaseStudyNarrativeBlocks(project);
    const partialBlocks = [
      project.overview.tldr,
      project.overview.context,
      ...project.challenge.paragraphs,
      project.understanding.intro,
      ...project.approach.paragraphs,
      project.solution.intro,
      project.reflections.summary,
    ];

    const fullWords = countWords(fullBlocks);
    const partialWords = countWords(partialBlocks);
    assert.ok(
      fullWords > partialWords,
      `${project.slug} full narrative word count (${fullWords}) should exceed partial count (${partialWords})`,
    );

    const metrics = getCaseStudyMetrics(project);
    assert.equal(metrics.wordCount, fullWords);
    assert.equal(metrics.readMinutes, Math.max(1, Math.ceil(fullWords / 210)));
    assert.equal(metrics.chapterCount, 7);
    assert.equal(metrics.interactivePrototypesCount, 1);
    assert.ok(metrics.visualPlatesCount >= 1);
    assert.equal(
      metrics.totalArtifactsCount,
      metrics.visualPlatesCount + metrics.interactivePrototypesCount,
    );
    assert.equal(metrics.iterationStagesCount, project.exploration.iterations.length);
  }
});

test('getProjectBySlug and getAdjacentProjects handle circular navigation cleanly', () => {
  assert.equal(getProjectBySlug(SAMPLE_PROJECTS, 'StallSync')?.title, 'StallSync');
  assert.equal(getProjectBySlug(SAMPLE_PROJECTS, 'missing'), undefined);

  const firstAdjacent = getAdjacentProjects(SAMPLE_PROJECTS, 'stallsync');
  assert.equal(firstAdjacent?.previous.slug, 'precognition-labs');
  assert.equal(firstAdjacent?.next.slug, 'music-discovery-pwa');

  const lastAdjacent = getAdjacentProjects(SAMPLE_PROJECTS, 'precognition-labs');
  assert.equal(lastAdjacent?.previous.slug, 'music-discovery-pwa');
  assert.equal(lastAdjacent?.next.slug, 'stallsync');

  assert.equal(getAdjacentProjects(SAMPLE_PROJECTS, 'missing'), null);
});

test('validateContactForm rejects empty or invalid inputs and accepts complete inquiries', () => {
  const emptyResult = validateContactForm({
    name: '',
    email: 'invalid-email',
    projectType: '',
    timeline: '',
    message: 'Too short',
  });

  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.projectType);
  assert.ok(emptyResult.errors.message);

  const validResult = validateContactForm({
    name: 'Maya Kapoor',
    email: 'maya@studio.co',
    projectType: 'Product Design',
    timeline: 'Next 1–2 months',
    message: 'We are designing an onboarding flow for a new logistics tool and would love your perspective.',
  });

  assert.equal(validResult.isValid, true);
  assert.deepEqual(validResult.errors, {});
});

test('P0.5: scroll offset math accounts for sticky header, optional subnav, and reduced motion', () => {
  assert.equal(
    computeScrollTargetTop({
      elementTopInViewport: 500,
      currentScrollY: 200,
      stickyHeaderHeight: 52,
      stickySubnavHeight: 0,
      breathingRoom: 28,
    }),
    620,
  );

  // With sticky Apple Local Ribbon subnav active
  assert.equal(
    computeScrollTargetTop({
      elementTopInViewport: 500,
      currentScrollY: 200,
      stickyHeaderHeight: 52,
      stickySubnavHeight: 52,
      breathingRoom: 28,
    }),
    568,
  );

  // Never scrolls above 0
  assert.equal(
    computeScrollTargetTop({
      elementTopInViewport: 20,
      currentScrollY: 0,
      stickyHeaderHeight: 52,
      breathingRoom: 28,
    }),
    0,
  );

  assert.equal(resolveScrollBehavior('smooth', false), 'smooth');
  assert.equal(resolveScrollBehavior('smooth', true), 'auto');
  assert.equal(resolveScrollBehavior('auto', false), 'auto');
});

test('readAloud timeline resolves scrubber drags, ±15s skips, and chapter sync cleanly', () => {
  const timeline = buildNarrationTimeline([
    {
      id: 'overview',
      num: '01',
      title: 'Overview',
      text: Array.from({ length: 55 }, () => 'overview').join(' '),
    },
    {
      id: 'challenge',
      num: '02',
      title: 'The Challenge',
      text: Array.from({ length: 110 }, () => 'challenge').join(' '),
    },
  ]);

  assert.equal(timeline.segments.length, 2);
  assert.equal(timeline.segments[0].startSec, 0);
  assert.equal(timeline.segments[0].durationSec, 20);
  assert.equal(timeline.segments[1].startSec, 20);
  assert.equal(timeline.totalDurationSec, 60);

  assert.equal(skipAudioTime(10, 15, timeline.totalDurationSec), 25);
  assert.equal(skipAudioTime(10, -15, timeline.totalDurationSec), 0);
  assert.equal(skipAudioTime(55, 15, timeline.totalDurationSec), 60);
  assert.equal(clampAudioTime(-5, 60), 0);

  const midSecond = resolvePositionAtTime(timeline, 35);
  assert.equal(midSecond?.segment.id, 'challenge');
  assert.ok((midSecond?.remainingText.length ?? 0) > 0);

  assert.equal(formatAudioTime(0), '0:00');
  assert.equal(formatAudioTime(75), '1:15');
});

test('P1.5: appearance system parses modes, resolves OS theme, and notifies reactive subscribers', () => {
  assert.equal(parseAppearanceMode('light'), 'light');
  assert.equal(parseAppearanceMode('dark'), 'dark');
  assert.equal(parseAppearanceMode('system'), 'system');
  assert.equal(parseAppearanceMode('invalid'), 'system');
  assert.equal(parseAppearanceMode(null), 'system');

  assert.equal(resolveAppearanceTheme('light', true), 'light');
  assert.equal(resolveAppearanceTheme('dark', false), 'dark');
  assert.equal(resolveAppearanceTheme('system', true), 'dark');
  assert.equal(resolveAppearanceTheme('system', false), 'light');

  resetAppearanceStateForTest('system', 'dark');
  assert.equal(getAppearanceMode(), 'system');
  assert.equal(getResolvedTheme(), 'dark');

  let notifications = 0;
  const unsubscribe = subscribeAppearance(() => {
    notifications += 1;
  });

  setAppearanceMode('light');
  assert.equal(getAppearanceMode(), 'light');
  assert.equal(getResolvedTheme(), 'light');
  assert.equal(notifications, 1);

  // Calling with same mode does not double-notify
  setAppearanceMode('light');
  assert.equal(notifications, 1);

  setAppearanceMode('dark');
  assert.equal(getResolvedTheme(), 'dark');
  assert.equal(notifications, 2);

  unsubscribe();
  setAppearanceMode('system');
  assert.equal(notifications, 2);

  resetAppearanceStateForTest('system', 'light');
});

test('P1.3: Effects Lab defines all 7 exploration tracks with valid in-bounds defaults', () => {
  assert.equal(EFFECT_TRACKS.length, 7);
  const defaults = createDefaultEffectsConfig();

  for (const track of EFFECT_TRACKS) {
    const config = defaults[track.id];
    assert.ok(config, `Missing default config for track ${track.id}`);
    assert.equal(config.enabled, true);
    assert.ok(
      track.variants.some((variant) => variant.id === config.variantId),
      `Default variant ${config.variantId} must belong to track ${track.id}`,
    );
    assert.ok(
      config.intensity >= track.primaryMin && config.intensity <= track.primaryMax,
      `Default intensity for ${track.id} must be within [${track.primaryMin}, ${track.primaryMax}]`,
    );
    assert.ok(
      config.secondary >= track.secondaryMin && config.secondary <= track.secondaryMax,
      `Default secondary for ${track.id} must be within [${track.secondaryMin}, ${track.secondaryMax}]`,
    );
  }
});

test('P1.4: Decision Log upserts cleanly, round-trips JSON, rejects malformed imports, and generates Markdown summary', () => {
  const t1 = '2026-11-25T10:00:00.000Z';
  const t2 = '2026-11-25T10:15:00.000Z';

  let log = upsertDecisionEntry(
    [],
    {
      subjectType: 'effect-track',
      subjectId: 'organic-texture',
      trackId: 'organic-texture',
      title: 'Organic Textures & Paper Grain',
      variantLabel: 'Fine Cotton Rag',
      status: 'approved',
      parameters: { enabled: true, intensity: 5, secondary: 180 },
      paletteContext: 'warm',
      themeContext: 'light',
      rationale: 'Softens clinical white bands without hurting legibility.',
    },
    t1,
  );

  assert.equal(log.length, 1);
  assert.equal(log[0].createdAt, t1);
  assert.equal(log[0].updatedAt, t1);
  assert.equal(log[0].status, 'approved');

  // Updating the same decision preserves createdAt and updates updatedAt
  log = upsertDecisionEntry(
    log,
    {
      id: log[0].id,
      subjectType: 'effect-track',
      subjectId: 'organic-texture',
      trackId: 'organic-texture',
      title: 'Organic Textures & Paper Grain',
      variantLabel: 'Fine Cotton Rag',
      status: 'promoted',
      parameters: { enabled: true, intensity: 4, secondary: 180 },
      paletteContext: 'warm',
      themeContext: 'light',
      rationale: 'Calibrated to 4% and documented for token promotion.',
    },
    t2,
  );

  assert.equal(log.length, 1);
  assert.equal(log[0].createdAt, t1);
  assert.equal(log[0].updatedAt, t2);
  assert.equal(log[0].status, 'promoted');

  // Add a second rejected decision to verify multi-status export
  log = upsertDecisionEntry(
    log,
    {
      subjectType: 'effect-track',
      subjectId: 'subtle-parallax',
      trackId: 'subtle-parallax',
      title: 'Subtle Parallax Depth',
      variantLabel: 'Gentle Media Drift',
      status: 'rejected',
      parameters: { enabled: true, intensity: 10, secondary: 50 },
      paletteContext: 'cool',
      themeContext: 'dark',
      rationale: 'Feels slightly distracting on dense case study reading.',
    },
    t2,
  );

  const exportedJson = serializeDecisionLogJson(log, t2);
  const imported = parseImportedDecisionLogJson(exportedJson);
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.entries.length, 2);
    assert.equal(imported.entries[0].status, 'rejected');
    assert.equal(imported.entries[1].status, 'promoted');
  }

  const malformed = parseImportedDecisionLogJson('{ not valid json');
  assert.equal(malformed.ok, false);

  const invalidPayload = parseImportedDecisionLogJson(JSON.stringify({ entries: [{ bad: true }] }));
  assert.equal(invalidPayload.ok, false);

  const markdown = generateTokenPromotionMarkdown(log, t2);
  assert.ok(markdown.includes('Token Promotion Summary'));
  assert.ok(markdown.includes('Promoted to Production: 1'));
  assert.ok(markdown.includes('Rejected (excluded from public site): 1'));
  assert.ok(markdown.includes('Fine Cotton Rag'));
  assert.ok(markdown.includes('Gentle Media Drift'));
});

test('P1.8: floating AudioPlayer dock visibility coordinates cleanly with Back-to-Top', () => {
  resetFloatingAudioDockForTest();
  assert.equal(isFloatingAudioDockVisible(), false);

  setFloatingAudioDockActive('dock-a', true);
  assert.equal(isFloatingAudioDockVisible(), true);

  setFloatingAudioDockActive('dock-b', true);
  setFloatingAudioDockActive('dock-a', false);
  assert.equal(isFloatingAudioDockVisible(), true);

  setFloatingAudioDockActive('dock-b', false);
  assert.equal(isFloatingAudioDockVisible(), false);
});

test('P1.9: project credits helper hides missing fields and PROJECTS contains zero fabricated clients or collaborators', () => {
  assert.equal(hasProjectCredits(undefined), false);
  assert.equal(hasProjectCredits({}), false);
  assert.equal(hasProjectCredits({ client: '   ', collaborators: [], tools: [''] }), false);
  assert.equal(hasProjectCredits({ tools: ['MediaPipe'] }), true);
  assert.equal(hasProjectCredits({ client: 'Example Studio' }), true);
  assert.equal(
    hasProjectCredits({ collaborators: [{ name: 'Jordan', role: 'Engineering' }] }),
    true,
  );

  // Confirm no fabricated client names or collaborators exist in public project data
  for (const project of PROJECTS) {
    assert.equal(project.credits?.client, undefined);
    assert.equal(project.credits?.collaborators, undefined);
  }
});

test('P1.10: public testimonials list is empty and unverified entries are strictly filtered out', () => {
  assert.equal(VERIFIED_TESTIMONIALS.length, 0);
  assert.equal(getVerifiedTestimonials(VERIFIED_TESTIMONIALS).length, 0);

  const mixed = [
    {
      id: 't1',
      quote: 'Unverified draft quote.',
      authorName: 'Test Person',
      role: 'Lead',
      organization: 'Org',
      verified: false,
    },
    {
      id: 't2',
      quote: 'Missing organization.',
      authorName: 'Test Person',
      role: 'Lead',
      organization: '   ',
      verified: true,
    },
    {
      id: 't3',
      quote: 'Verified collaboration note.',
      authorName: 'Verified Author',
      role: 'Founder',
      organization: 'Verified Studio',
      projectSlug: 'stallsync',
      verified: true,
    },
  ];

  const verifiedAll = getVerifiedTestimonials(mixed);
  assert.equal(verifiedAll.length, 1);
  assert.equal(verifiedAll[0].id, 't3');
  assert.equal(getVerifiedTestimonials(mixed, 'stallsync').length, 1);
  assert.equal(getVerifiedTestimonials(mixed, 'hubapps').length, 0);
});

test('P1.11: getRelatedProjects recommends up to 2 relevant projects and never recommends current project', () => {
  for (const project of PROJECTS) {
    const related = getRelatedProjects(PROJECTS, project.slug, 2);
    assert.equal(related.length, 2);
    assert.ok(
      related.every((rec) => rec.project.slug !== project.slug),
      `${project.slug} must never be recommended to itself`,
    );
    assert.notEqual(related[0].project.slug, related[1].project.slug);
    assert.ok(related[0].reason.length > 0);
  }

  // Web Design project should prioritize the other web-design project first
  const webDesignRelated = getRelatedProjects(PROJECTS, 'precognition-labs', 2);
  assert.equal(webDesignRelated[0].project.slug, 'curse-of-the-mudradhaar');
});

test('P1.12: queryProjects composes keyword search (title, discipline, platform, tools), category filter, and sorting', () => {
  // Default featured preserves curated order
  const featured = queryProjects(PROJECTS, { filter: 'all', sort: 'featured' });
  assert.deepEqual(
    featured.map((p) => p.slug),
    PROJECTS.map((p) => p.slug),
  );

  // Alphabetical sorting
  const alpha = queryProjects(PROJECTS, { filter: 'all', sort: 'alphabetical' });
  assert.equal(alpha[0].slug, 'hubapps');
  assert.equal(alpha[alpha.length - 1].slug, 'curse-of-the-mudradhaar');

  // Newest sorting places 2026 projects ahead of 2025 projects
  const newest = queryProjects(PROJECTS, { filter: 'all', sort: 'newest' });
  assert.equal(newest[0].year, '2026');
  assert.equal(newest[1].year, '2026');

  // Tool search matches MediaPipe on The Curse of the Mudradhaar
  const byTool = queryProjects(PROJECTS, {
    filter: 'all',
    searchQuery: 'MediaPipe',
    sort: 'featured',
  });
  assert.equal(byTool.length, 1);
  assert.equal(byTool[0].slug, 'curse-of-the-mudradhaar');

  // Platform + category combined search
  const byPlatformAndCategory = queryProjects(PROJECTS, {
    filter: 'saas',
    searchQuery: 'tablet',
    sort: 'featured',
  });
  assert.equal(byPlatformAndCategory.length, 1);
  assert.equal(byPlatformAndCategory[0].slug, 'mycroharvest');

  // Non-matching query yields clean empty array
  const empty = queryProjects(PROJECTS, {
    filter: 'saas',
    searchQuery: 'mediapipe',
  });
  assert.equal(empty.length, 0);
});

test('P1.13: Design Journal routes, Draft labeling, reading time, topic filtering, and related notes work cleanly', () => {
  assert.deepEqual(parseRoute('/play'), { page: 'notes' });
  assert.deepEqual(parseRoute('/notes'), { page: 'notes' });
  assert.deepEqual(parseRoute('/notes/'), { page: 'notes' });
  assert.deepEqual(parseRoute('/notes/calm-density-in-operational-software/'), {
    page: 'note-detail',
    slug: 'calm-density-in-operational-software',
  });

  assert.ok(JOURNAL_NOTES.length >= 4);

  // Every seed essay MUST be explicitly marked Draft
  for (const note of JOURNAL_NOTES) {
    assert.equal(note.status, 'draft');
    const metrics = getNoteMetrics(note);
    assert.ok(metrics.wordCount > 100);
    assert.equal(metrics.readMinutes, Math.max(1, Math.ceil(metrics.wordCount / 210)));
    assert.equal(metrics.sectionCount, note.sections.length);
    assert.equal(getNoteBySlug(JOURNAL_NOTES, note.slug)?.slug, note.slug);

    const related = getRelatedNotes(JOURNAL_NOTES, note.slug, 2);
    assert.equal(related.length, 2);
    assert.ok(related.every((r) => r.slug !== note.slug));
  }

  const topicCounts = getNoteTopicCounts(JOURNAL_NOTES, NOTE_TOPICS);
  assert.equal(topicCounts.all, JOURNAL_NOTES.length);
  const sumTopics = NOTE_TOPICS.reduce((acc, topic) => acc + topicCounts[topic], 0);
  assert.equal(sumTopics, JOURNAL_NOTES.length);

  const filtered = filterNotesByTopic(JOURNAL_NOTES, 'Interaction Design');
  assert.equal(filtered.length, topicCounts['Interaction Design']);
  assert.ok(filtered.every((n) => n.topic === 'Interaction Design'));
});

test('P2.1: promoteApprovedDecisions transitions ONLY approved entries to promoted and preserves rejected/exploring', () => {
  const t1 = '2026-11-25T10:00:00.000Z';
  const t2 = '2026-11-25T12:00:00.000Z';

  let log = upsertDecisionEntry(
    [],
    {
      subjectType: 'effect-track',
      subjectId: 'organic-texture',
      trackId: 'organic-texture',
      title: 'Organic Textures & Paper Grain',
      variantLabel: 'Fine Cotton Rag',
      status: 'approved',
      parameters: { enabled: true, intensity: 4, secondary: 180 },
      paletteContext: 'cool',
      themeContext: 'light',
      rationale: 'Approved for promotion.',
    },
    t1,
  );

  log = upsertDecisionEntry(
    log,
    {
      subjectType: 'effect-track',
      subjectId: 'subtle-parallax',
      trackId: 'subtle-parallax',
      title: 'Subtle Parallax Depth',
      variantLabel: 'Gentle Media Drift',
      status: 'rejected',
      parameters: { enabled: true, intensity: 8, secondary: 50 },
      paletteContext: 'cool',
      themeContext: 'dark',
      rationale: 'Too distracting.',
    },
    t1,
  );

  log = upsertDecisionEntry(
    log,
    {
      subjectType: 'effect-track',
      subjectId: 'backdrop-blur',
      trackId: 'backdrop-blur',
      title: 'Blur & Backdrop Blur Materials',
      variantLabel: 'Thin Material (12px)',
      status: 'exploring',
      parameters: { enabled: true, intensity: 12, secondary: 82 },
      paletteContext: 'warm',
      themeContext: 'light',
      rationale: 'Still comparing.',
    },
    t1,
  );

  const { nextEntries, promotedCount } = promoteApprovedDecisions(log, t2);
  assert.equal(promotedCount, 1);

  const bySubject = new Map(nextEntries.map((entry) => [entry.subjectId, entry]));
  assert.equal(bySubject.get('organic-texture')?.status, 'promoted');
  assert.equal(bySubject.get('organic-texture')?.updatedAt, t2);
  assert.equal(bySubject.get('subtle-parallax')?.status, 'rejected');
  assert.equal(bySubject.get('subtle-parallax')?.updatedAt, t1);
  assert.equal(bySubject.get('backdrop-blur')?.status, 'exploring');
  assert.equal(bySubject.get('backdrop-blur')?.updatedAt, t1);

  // Re-running promotion when zero entries are approved is a clean no-op
  const secondPass = promoteApprovedDecisions(nextEntries, '2026-11-25T13:00:00.000Z');
  assert.equal(secondPass.promotedCount, 0);
});

test('P2.2: reading depth chapters, skim read time, and AudioPlayer narration segments stay strictly synchronized', () => {
  const skimChapters = getCaseStudyChaptersForDepth('skim');
  const fullChapters = getCaseStudyChaptersForDepth('full');

  assert.equal(skimChapters.length, 4);
  assert.equal(fullChapters.length, 7);

  for (const project of PROJECTS) {
    const fullMetrics = getCaseStudyMetrics(project);
    const skimMinutes = estimateSkimReadMinutes(project);
    assert.ok(skimMinutes >= 1, `${project.slug} skim minutes should be at least 1`);
    assert.ok(
      skimMinutes <= fullMetrics.readMinutes,
      `${project.slug} skim minutes (${skimMinutes}) should not exceed full minutes (${fullMetrics.readMinutes})`,
    );

    const skimSegments = buildCaseStudyNarrationSegments(project, 'skim');
    const fullSegments = buildCaseStudyNarrationSegments(project, 'full');

    assert.deepEqual(
      skimSegments.map((s) => s.id),
      skimChapters.map((c) => c.id),
    );
    assert.deepEqual(
      fullSegments.map((s) => s.id),
      fullChapters.map((c) => c.id),
    );
    assert.ok(skimSegments.every((s) => s.text.trim().length > 20));
    assert.ok(fullSegments.every((s) => s.text.trim().length > 20));
  }
});

test('P2.3: toast store enforces single non-stacking toast lifecycle and notifies subscribers', () => {
  resetToastForTest();
  assert.equal(getActiveToast(), null);

  let notifications = 0;
  const unsubscribe = subscribeToast(() => {
    notifications += 1;
  });

  const first = showToast({ message: 'Email copied to clipboard', tone: 'success' });
  assert.equal(getActiveToast()?.id, first.id);
  assert.equal(getActiveToast()?.message, 'Email copied to clipboard');
  assert.equal(notifications, 1);

  const second = showToast({ message: 'Switched to Dark mode', tone: 'info' });
  assert.equal(getActiveToast()?.id, second.id);
  assert.equal(getActiveToast()?.message, 'Switched to Dark mode');
  assert.equal(notifications, 2);

  dismissToast();
  assert.equal(getActiveToast(), null);
  assert.equal(notifications, 3);

  // Dismissing when already empty does not emit redundantly
  dismissToast();
  assert.equal(notifications, 3);

  unsubscribe();
  resetToastForTest();
});

test('P2.4: Command Palette searches public case studies, chapters, notes, and actions while strictly excluding /design-system', () => {
  const items = buildPublicCommandPaletteItems(PROJECTS, JOURNAL_NOTES, {
    soundEnabled: true,
    appearanceMode: 'system',
    largeText: false,
    focusMode: false,
  });

  // Zero private workshop paths or references anywhere in the index
  for (const item of items) {
    if (item.action.type === 'navigate') {
      assert.ok(
        !item.action.path.includes('design-system') &&
          !item.action.path.includes('toc-lab') &&
          !item.action.path.includes('/icons'),
        `Private route leaked into Command Palette: ${item.action.path}`,
      );
    }
  }

  // Searching internal workshop terms yields zero workshop routes
  for (const forbiddenQuery of ['design-system', 'workshop', 'toc lab', 'effects lab']) {
    const results = searchCommandPaletteItems(items, forbiddenQuery);
    assert.equal(
      results.length,
      0,
      `Query "${forbiddenQuery}" should not surface private workshop entries`,
    );
  }

  // Empty query prioritizes top-level items and hides verbose chapters until typed
  const initial = searchCommandPaletteItems(items, '');
  assert.ok(initial.some((item) => item.group === 'Case Studies'));
  assert.ok(initial.some((item) => item.group === 'Notes'));
  assert.ok(initial.some((item) => item.group === 'Actions'));
  assert.ok(initial.every((item) => item.group !== 'Chapters'));

  // Specific case study & chapter queries match accurately
  const stallMatches = searchCommandPaletteItems(items, 'stallsync exploration');
  assert.ok(
    stallMatches.some(
      (item) =>
        item.action.type === 'navigate' &&
        item.action.path === '/work/stallsync#exploration',
    ),
  );

  const emailAction = searchCommandPaletteItems(items, 'copy email');
  assert.ok(emailAction.some((item) => item.action.type === 'copy-email'));
});

test('P2.7: public PROJECTS contain zero fabricated beforeAfter image pairs', () => {
  for (const project of PROJECTS) {
    assert.equal(project.beforeAfter, undefined);
  }
});

test('P2.8: mobile bottom reading bar coordinates ref-counted visibility cleanly alongside floating AudioPlayer dock', () => {
  resetFloatingAudioDockForTest();
  assert.equal(isMobileReadingBarVisible(), false);

  setMobileReadingBarActive('case-study-mobile-bar', true);
  assert.equal(isMobileReadingBarVisible(), true);

  setMobileReadingBarActive('secondary-bar', true);
  setMobileReadingBarActive('case-study-mobile-bar', false);
  assert.equal(isMobileReadingBarVisible(), true);

  setMobileReadingBarActive('secondary-bar', false);
  assert.equal(isMobileReadingBarVisible(), false);

  resetFloatingAudioDockForTest();
});

test('P2.9: Reader Comfort preferences manage text size and focus mode cleanly without redundant emits', () => {
  resetReaderPreferencesForTest({ textSize: 'default', focusMode: false });
  assert.deepEqual(getReaderPreferences(), { textSize: 'default', focusMode: false });

  let notifications = 0;
  const unsubscribe = subscribeReaderPreferences(() => {
    notifications += 1;
  });

  setReaderTextSize('large');
  assert.equal(getReaderPreferences().textSize, 'large');
  assert.equal(notifications, 1);

  // Same value should not re-notify
  setReaderTextSize('large');
  assert.equal(notifications, 1);

  const toggled = toggleFocusReading();
  assert.equal(toggled, true);
  assert.equal(getReaderPreferences().focusMode, true);
  assert.equal(notifications, 2);

  setFocusReading(false);
  assert.equal(getReaderPreferences().focusMode, false);
  assert.equal(notifications, 3);

  unsubscribe();
  resetReaderPreferencesForTest();
});

test('P2.10: Hyderabad IST local time utility formats Asia/Kolkata UTC+5:30 accurately', () => {
  // 2026-06-15T12:00:00.000Z === 05:30:00 PM IST (Asia/Kolkata, UTC+5:30)
  const fixedUtc = new Date('2026-06-15T12:00:00.000Z');
  const formatted = formatHyderabadTime(fixedUtc);
  assert.match(formatted, /05:30:00\s*PM/);

  const snapshot = getHyderabadClockSnapshot(fixedUtc);
  assert.equal(snapshot.timezoneLabel, 'IST · UTC+5:30');
  assert.equal(snapshot.partOfDay, 'Evening');
  assert.ok(snapshot.dateString.includes('15'));

  // 2026-12-03T03:15:00.000Z === 08:45:00 AM IST -> minute hand at 270°, hour hand at 262.5°
  const morningIst = getHyderabadClockAngles(new Date('2026-12-03T03:15:00.000Z'));
  assert.equal(morningIst.hour24, 8);
  assert.equal(morningIst.minute, 45);
  assert.equal(morningIst.minuteDeg, 270);
  assert.equal(morningIst.hourDeg, 262.5);
  assert.equal(getHyderabadWackyDetails(8).text, 'Might be walking Kaju');
  assert.equal(getHyderabadWackyDetails(8).doodle, 'paw');
  assert.equal(getHyderabadWackyStatus(13), 'Might be chomping');
  assert.equal(getHyderabadWackyStatus(15), 'Thinking of saving the future');
  assert.equal(snapshot.wackyStatus, getHyderabadWackyStatus(17));
});

test('P3.1: WCAG 2.2 AA contrast audit passes >= 4.5:1 across all 100 Cool/Warm and Light/Dark token pairs (including semantic status tokens)', () => {
  const checks = auditThemeContrast();
  assert.equal(checks.length, 100);

  const failures = checks.filter((item) => !item.passesAA);
  assert.deepEqual(
    failures,
    [],
    `WCAG AA contrast failures detected: ${JSON.stringify(failures)}`,
  );

  // Sanity check standard black/white ratio calculation
  assert.equal(Math.round(contrastRatio('#000000', '#ffffff')), 21);
});

test('P3.2: resolveRouteSeo emits unique titles/descriptions, CreativeWork/Person JSON-LD, and strict noindex on /design-system and draft Notes', () => {
  const origin = 'https://rohitsai.design';

  const homeSeo = resolveRouteSeo({
    route: { page: 'home' },
    notes: JOURNAL_NOTES,
    origin,
  });
  const aboutSeo = resolveRouteSeo({
    route: { page: 'about' },
    notes: JOURNAL_NOTES,
    origin,
  });
  const contactSeo = resolveRouteSeo({
    route: { page: 'contact' },
    notes: JOURNAL_NOTES,
    origin,
  });
  const caseSeo = resolveRouteSeo({
    route: { page: 'case-study', slug: PROJECTS[0].slug },
    project: PROJECTS[0],
    notes: JOURNAL_NOTES,
    origin,
  });
  const notesIndexSeo = resolveRouteSeo({
    route: { page: 'notes' },
    notes: JOURNAL_NOTES,
    origin,
  });
  const draftNoteSeo = resolveRouteSeo({
    route: { page: 'note-detail', slug: JOURNAL_NOTES[0].slug },
    note: JOURNAL_NOTES[0],
    notes: JOURNAL_NOTES,
    origin,
  });
  const workshopSeo = resolveRouteSeo({
    route: { page: 'design-system', section: 'effects' },
    notes: JOURNAL_NOTES,
    origin,
  });

  // Unique titles across public pages
  const publicTitles = new Set([
    homeSeo.title,
    aboutSeo.title,
    contactSeo.title,
    caseSeo.title,
    notesIndexSeo.title,
  ]);
  assert.equal(publicTitles.size, 5);

  // Public pages indexable with appropriate Schema.org JSON-LD
  assert.equal(homeSeo.robots, 'index, follow');
  assert.ok(homeSeo.jsonLd && '@graph' in homeSeo.jsonLd);
  assert.equal(aboutSeo.robots, 'index, follow');
  assert.equal(aboutSeo.jsonLd?.['@type'], 'ProfilePage');
  assert.equal(contactSeo.robots, 'index, follow');
  assert.equal(contactSeo.jsonLd?.['@type'], 'ContactPage');
  assert.equal(caseSeo.robots, 'index, follow');
  assert.equal(caseSeo.jsonLd?.['@type'], 'CreativeWork');

  // Draft notes and private workshop strictly excluded from indexing
  assert.equal(notesIndexSeo.robots, 'noindex, follow');
  assert.equal(notesIndexSeo.jsonLd, null);
  assert.equal(draftNoteSeo.robots, 'noindex, nofollow');
  assert.equal(draftNoteSeo.jsonLd, null);
  assert.equal(workshopSeo.robots, 'noindex, nofollow');
  assert.equal(workshopSeo.jsonLd, null);
});

test('P3.3: privacy-respecting analytics stays disabled without credentials and strictly excludes /design-system and internal lab routes', () => {
  assert.equal(getAnalyticsConfig({ apiKey: '' }).enabled, false);
  assert.equal(getAnalyticsConfig({ apiKey: 'MY_POSTHOG_PROJECT_API_KEY' }).enabled, false);
  assert.equal(getAnalyticsConfig({ apiKey: 'your_key_here' }).enabled, false);

  const liveCfg = getAnalyticsConfig({
    apiKey: 'phc_example_live_key_12345',
    host: 'https://eu.i.posthog.com/',
  });
  assert.equal(liveCfg.enabled, true);
  assert.equal(liveCfg.host, 'https://eu.i.posthog.com');

  assert.equal(isAnalyticsPathAllowed('/'), true);
  assert.equal(isAnalyticsPathAllowed('/work/stallsync'), true);
  assert.equal(isAnalyticsPathAllowed('/about'), true);
  assert.equal(isAnalyticsPathAllowed('/contact'), true);
  assert.equal(isAnalyticsPathAllowed('/design-system'), false);
  assert.equal(isAnalyticsPathAllowed('/design-system/effects'), false);
  assert.equal(isAnalyticsPathAllowed('/toc-lab'), false);
  assert.equal(isAnalyticsPathAllowed('/icons'), false);
});

test('Cycle 2 Impl 01: /work route resolves dedicated Work index SEO with CollectionPage JSON-LD', () => {
  const workSeo = resolveRouteSeo({
    route: parseRoute('/work'),
    notes: JOURNAL_NOTES,
    origin: 'https://rohitsai.design',
  });
  assert.equal(workSeo.canonicalPath, '/work');
  assert.equal(workSeo.robots, 'index, follow');
  assert.equal(workSeo.jsonLd?.['@type'], 'CollectionPage');
  assert.ok(workSeo.title.includes('Work'));
});

test('Final QA: unknown project/note slugs and invalid paths fall back safely without broken SEO metadata', () => {
  assert.equal(getProjectBySlug(PROJECTS, 'does-not-exist'), undefined);
  assert.equal(getNoteBySlug(JOURNAL_NOTES, 'does-not-exist'), undefined);

  const missingCaseSeo = resolveRouteSeo({
    route: parseRoute('/work/does-not-exist'),
    project: undefined,
    notes: JOURNAL_NOTES,
    origin: 'https://rohitsai.design',
  });
  assert.equal(missingCaseSeo.canonicalPath, '/');
  assert.equal(missingCaseSeo.robots, 'index, follow');

  const missingNoteSeo = resolveRouteSeo({
    route: parseRoute('/notes/does-not-exist'),
    note: undefined,
    notes: JOURNAL_NOTES,
    origin: 'https://rohitsai.design',
  });
  assert.equal(missingNoteSeo.canonicalPath, '/');

  assert.deepEqual(parseRoute('/unknown/deep/path'), { page: 'home' });
  assert.deepEqual(parseRoute('/design-system/effects'), {
    page: 'design-system',
    section: 'effects',
  });
});

test('Final QA: static index.html JSON-LD, robots.txt, sitemap.xml, and all project images are valid and consistent', () => {
  const rootDir = path.resolve(import.meta.dirname, '../..');

  // 1. Every coverImage and gallery src in PROJECTS exists on disk
  for (const project of PROJECTS) {
    const coverPath = path.join(rootDir, project.coverImage.replace(/^\//, ''));
    assert.equal(
      fs.existsSync(coverPath),
      true,
      `Missing cover image on disk: ${project.coverImage}`,
    );
    for (const item of project.solution.gallery) {
      const galleryPath = path.join(rootDir, item.src.replace(/^\//, ''));
      assert.equal(
        fs.existsSync(galleryPath),
        true,
        `Missing gallery image on disk: ${item.src}`,
      );
    }
    if (project.brandShowcase) {
      for (const plate of project.brandShowcase.fullWidthMockups) {
        const platePath = path.join(rootDir, plate.src.replace(/^\//, ''));
        assert.equal(
          fs.existsSync(platePath),
          true,
          `Missing brand mockup image on disk: ${plate.src}`,
        );
      }
      for (const tile of project.brandShowcase.bentoItems) {
        const tilePath = path.join(rootDir, tile.src.replace(/^\//, ''));
        assert.equal(
          fs.existsSync(tilePath),
          true,
          `Missing brand bento image on disk: ${tile.src}`,
        );
      }
    }
  }

  // 2. index.html static JSON-LD parses validly and matches SITE_CONFIG.socials
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const jsonLdMatch = indexHtml.match(
    /<script type="application\/ld\+json" data-seo-jsonld="true">([\s\S]*?)<\/script>/,
  );
  assert.ok(jsonLdMatch, 'Static JSON-LD script missing from index.html');
  const parsedLd = JSON.parse(jsonLdMatch[1]) as {
    '@graph': Array<{ '@type': string; sameAs?: string[] }>;
  };
  const personNode = parsedLd['@graph'].find((n) => n['@type'] === 'Person');
  assert.ok(personNode, 'Person schema missing in index.html JSON-LD');
  assert.deepEqual(
    personNode.sameAs,
    SITE_CONFIG.socials.map((s) => s.href),
  );

  // 3. robots.txt explicitly disallows /design-system and legacy lab routes
  const robotsTxt = fs.readFileSync(
    path.join(rootDir, 'public/robots.txt'),
    'utf8',
  );
  assert.ok(robotsTxt.includes('Disallow: /design-system'));
  assert.ok(robotsTxt.includes('Disallow: /toc-lab'));
  assert.ok(robotsTxt.includes('Disallow: /icons'));

  // 4. sitemap.xml contains all 6 published case studies and excludes /design-system
  const sitemapXml = fs.readFileSync(
    path.join(rootDir, 'public/sitemap.xml'),
    'utf8',
  );
  for (const project of PROJECTS) {
    assert.ok(
      sitemapXml.includes(`/work/${project.slug}</loc>`),
      `Missing /work/${project.slug} in sitemap.xml`,
    );
  }
  assert.equal(sitemapXml.includes('/design-system</loc>'), false);
  assert.equal(sitemapXml.includes('/notes/</loc>'), false);
});

test('AudioPlayer speech quality: prioritizes Google & Apple neural voices, calibrates rate/pitch/volume, cleans prose, splits safe chunks, and builds deterministic waveform profile', () => {
  const sampleVoices = [
    { name: 'Albert', lang: 'en-US', voiceURI: 'albert', localService: true },
    { name: 'Bad News', lang: 'en-US', voiceURI: 'bad-news', localService: true },
    { name: 'Bells', lang: 'en-US', voiceURI: 'bells', localService: true },
    { name: 'Zarvox', lang: 'en-US', voiceURI: 'zarvox', localService: true },
    { name: 'Samantha (Compact)', lang: 'en-US', voiceURI: 'com.apple.voice.compact.en-US.Samantha', localService: true },
    { name: 'Samantha', lang: 'en-US', voiceURI: 'com.apple.speech.synthesis.voice.samantha', localService: true },
    { name: 'Ava (Premium)', lang: 'en-US', voiceURI: 'com.apple.voice.premium.en-US.Ava', localService: true },
    { name: 'Google US English', lang: 'en-US', voiceURI: 'google-us', localService: false },
    { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', voiceURI: 'ms-aria', localService: false },
    { name: 'Microsoft David', lang: 'en-US', voiceURI: 'ms-david', localService: true },
  ];

  const ranked = rankSpeechVoices(sampleVoices);
  const names = ranked.map((r) => r.voice.name);

  // Novelty / joke voices must be completely filtered out
  assert.equal(names.includes('Albert'), false);
  assert.equal(names.includes('Bad News'), false);
  assert.equal(names.includes('Bells'), false);
  assert.equal(names.includes('Zarvox'), false);

  // Google & Apple neural voices must rank ahead of Microsoft / standard / compact voices
  const topTwoUris = [ranked[0].voice.voiceURI, ranked[1].voice.voiceURI];
  assert.ok(topTwoUris.includes('google-us'), 'Google US English should be in top two');
  assert.ok(
    topTwoUris.includes('com.apple.voice.premium.en-US.Ava'),
    'Apple Premium neural voice should be in top two',
  );
  assert.equal(ranked[2].voice.voiceURI, 'ms-aria');
  assert.equal(ranked[3].voice.voiceURI, 'com.apple.speech.synthesis.voice.samantha');

  // Provider detection classifies Google, Apple, Neural, and System accurately
  assert.equal(detectVoiceProvider(sampleVoices[7]), 'google');
  assert.equal(detectVoiceProvider(sampleVoices[6]), 'apple');
  assert.equal(detectVoiceProvider(sampleVoices[8]), 'neural');
  assert.equal(detectVoiceProvider(sampleVoices[9]), 'system');

  // Calibrated speech parameters explicitly set rate, pitch, volume, and lang per provider
  const googleParams = computeCalibratedSpeechParams(
    DEFAULT_SPEECH_TUNING,
    sampleVoices[7],
  );
  assert.equal(googleParams.rate, 0.97);
  assert.equal(googleParams.pitch, 0.98);
  assert.equal(googleParams.volume, 1);
  assert.equal(googleParams.lang, 'en-US');

  const systemParams = computeCalibratedSpeechParams(
    { rate: 1, pitch: 0.98, volume: 0.85 },
    sampleVoices[9],
  );
  assert.equal(systemParams.rate, 0.94);
  assert.equal(systemParams.pitch, 0.96);
  assert.equal(systemParams.volume, 0.85);

  // Spoken prose cleaner removes double periods, em-dashes, middle dots, and awkward tokens
  const cleaned = prepareTextForSpeech(
    'StallSync.. UI/UX · 3m × 3m — calm density & ±15s skip',
  );
  assert.equal(cleaned.includes('..'), false);
  assert.equal(cleaned.includes('·'), false);
  assert.equal(cleaned.includes('—'), false);
  assert.ok(cleaned.includes('UI and UX'));
  assert.ok(cleaned.includes('3m by 3m'));
  assert.ok(cleaned.includes('plus or minus 15 seconds'));

  // Sentence chunker breaks long prose into <= 190 char Chrome-safe chunks
  const longChapter =
    'Operational tools rarely fail because they show too much information. They fail when every metric, status badge, and button shouts at the exact same visual volume across an eight-hour workday, forcing operators to re-parse inconsistent typography, competing border weights, and saturated pills on every single row without a predictable spatial anchor. Pairing a steady primary canvas with a predictable detail inspector restores clarity immediately.';
  const chunks = splitIntoSpeechChunks(longChapter, 190);
  assert.ok(chunks.length >= 3);
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 190, `Chunk exceeded 190 chars: ${chunk.length}`);
  }

  // Deterministic waveform profile generator outputs sculpted amplitudes in [0.18, 0.92]
  const sampleSegments = [
    { id: 'overview', num: '01', title: 'Overview', text: longChapter },
    { id: 'challenge', num: '02', title: 'Challenge', text: cleaned },
  ];
  const profileA = buildWaveformProfile(sampleSegments, 44);
  const profileB = buildWaveformProfile(sampleSegments, 44);
  assert.equal(profileA.length, 44);
  assert.deepEqual(profileA, profileB);
  for (const amp of profileA) {
    assert.ok(amp >= 0.18 && amp <= 0.92, `Amplitude out of bounds: ${amp}`);
  }
});

test('Cycle 2 Stage 1: Portfolio Studio first-class navigation, 5-group IA, 16 routes, and noindex metadata', () => {
  // 1. Primary navigation always includes "Design System" linking to /design-system
  const primaryNav = getPrimaryNavItems();
  assert.deepEqual(
    primaryNav.map((i) => i.label),
    ['Work', 'About me', 'Playground', 'Contact', 'Design System'],
  );
  const workNavItem = primaryNav.find((i) => i.label === 'Work');
  assert.ok(workNavItem);
  assert.equal(workNavItem.path, '/work');
  assert.equal(workNavItem.match({ page: 'work' }), true);
  assert.equal(workNavItem.match({ page: 'case-study', slug: 'stallsync' }), true);
  assert.equal(workNavItem.match({ page: 'home' }), false);

  const studioNavItem = primaryNav.find((i) => i.label === 'Design System');
  assert.ok(studioNavItem);
  assert.equal(studioNavItem.path, '/design-system');
  assert.equal(
    studioNavItem.match({ page: 'design-system', section: 'typography' }),
    true,
  );
  assert.equal(studioNavItem.match({ page: 'home' }), false);

  // 2. Portfolio Studio IA has 5 groups, 21 unique destinations (all live)
  assert.deepEqual(
    STUDIO_NAV_GROUPS.map((g) => g.label),
    ['Foundations', 'Library', 'Behaviour', 'Exploration', 'System'],
  );
  const destinations = getAllStudioDestinations();
  assert.equal(destinations.length, 21);
  assert.equal(new Set(destinations.map((d) => d.id)).size, 21);
  assert.equal(new Set(destinations.map((d) => d.path)).size, 21);

  const liveDestinations = destinations.filter((d) => d.status === 'live');
  const plannedDestinations = destinations.filter((d) => d.status === 'planned');
  assert.equal(liveDestinations.length, 21);
  assert.equal(plannedDestinations.length, 0);

  // 3. Every Studio destination resolves unconditionally and emits noindex, nofollow with zero JSON-LD
  for (const dest of destinations) {
    assert.deepEqual(parseRoute(dest.path), {
      page: 'design-system',
      section: dest.id,
    });

    const seo = resolveRouteSeo({
      route: { page: 'design-system', section: dest.id },
      notes: JOURNAL_NOTES,
      origin: 'https://rohitsai.design',
    });
    assert.equal(seo.robots, 'noindex, nofollow');
    assert.equal(seo.jsonLd, null);
    assert.ok(seo.title.includes(dest.label));
    assert.equal(getStudioDestination(dest.id).id, dest.id);
  }

  // Legacy aliases & unknown sub-routes remain supported
  assert.deepEqual(parseRoute('/design-system/overview'), {
    page: 'design-system',
    section: 'overview',
  });
  assert.deepEqual(parseRoute('/design-system/unknown-subroute'), {
    page: 'design-system',
    section: 'overview',
  });
});

test('Cycle 2 Stage 2: Foundations reference catalog matches src/index.css verbatim, computes exact WCAG & responsive clamp math, and documents all real codebase gaps', () => {
  const rootDir = path.resolve(import.meta.dirname, '../..');
  const indexCss = fs.readFileSync(path.join(rootDir, 'src/index.css'), 'utf8');

  // 1. Every documented CSS custom property in COLOR_TOKENS, EDITORIAL_MEASURES, and ELEVATION_LEVELS exists in src/index.css
  for (const token of COLOR_TOKENS) {
    assert.ok(
      indexCss.includes(`${token.token}:`),
      `Color token missing from src/index.css: ${token.token}`,
    );
  }
  for (const measure of EDITORIAL_MEASURES) {
    assert.ok(
      indexCss.includes(`${measure.token}:`),
      `Measure token missing from src/index.css: ${measure.token}`,
    );
  }
  for (const elev of ELEVATION_LEVELS) {
    assert.ok(
      indexCss.includes(`${elev.token}:`),
      `Shadow token missing from src/index.css: ${elev.token}`,
    );
  }

  // 2. Documented secondary ink matches calibrated Warm/Cool values (#525259 cool-light, #54504a warm-light)
  const secondaryInk = COLOR_TOKENS.find(
    (t) => t.token === '--apple-label-secondary',
  );
  assert.ok(secondaryInk);
  assert.equal(getTokenValueForMatrix(secondaryInk, 'cool', 'light'), '#525259');
  assert.equal(getTokenValueForMatrix(secondaryInk, 'warm', 'light'), '#54504a');

  // 3. Contrast evaluator classifies AA/AAA/Fail accurately
  const highContrast = evaluateContrastPair('#181715', '#faf8f6');
  assert.equal(highContrast.aaNormal, true);
  assert.equal(highContrast.aaaNormal, true);
  assert.equal(highContrast.grade, 'AAA');

  const btnContrast = evaluateContrastPair('#ffffff', '#1d56c9');
  assert.equal(btnContrast.aaNormal, true);
  assert.equal(btnContrast.grade, 'AA');

  const failingPair = evaluateContrastPair('#8e8e93', '#ffffff');
  assert.equal(failingPair.aaNormal, false);

  // 4. Responsive typography clamp calculator matches production clamp() bounds and Reader Comfort Large overrides
  const displayStyle = TYPOGRAPHY_STYLES.find((t) => t.id === 'display');
  const bodyStyle = TYPOGRAPHY_STYLES.find((t) => t.id === 'body');
  assert.ok(displayStyle && bodyStyle);
  assert.equal(computeTypeSizeAtViewport(displayStyle, 375, false), 44);
  assert.equal(computeTypeSizeAtViewport(displayStyle, 1440, false), 72);
  assert.equal(computeTypeSizeAtViewport(bodyStyle, 1440, false), 17);
  assert.equal(computeTypeSizeAtViewport(bodyStyle, 1440, true), 19);

  // 5. All five foundation domains have complete reference coverage and transparent gaps per domain
  assert.equal(FONT_FAMILIES.length, 3);
  assert.equal(TYPOGRAPHY_STYLES.length, 11);
  assert.equal(SPACING_SCALE.length, 10);
  assert.equal(LAYOUT_TOKENS.length, 6);
  assert.equal(RESPONSIVE_BREAKPOINTS.length, 5);
  assert.equal(RADIUS_SCALE.length, 7);
  assert.equal(ELEVATION_LEVELS.length, 7);
  assert.equal(FOUNDATION_GAPS.length, 7);

  for (const domain of [
    'colour-themes',
    'typography',
    'spacing-layout',
    'surfaces-elevation',
  ] as const) {
    assert.ok(
      getGapsByDomain(domain).length >= 1,
      `Expected documented gap audit entries for ${domain}`,
    );
  }
});

test('Cycle 2 Stage 2.5: Foundation gap resolution achieves 4-matrix sandbox parity, adds AA status tokens, aligns base h4 to SF Pro Text, and avoids unnecessary token bloat', () => {
  const rootDir = path.resolve(import.meta.dirname, '../..');
  const indexCss = fs.readFileSync(path.join(rootDir, 'src/index.css'), 'utf8');

  // 1. Extract the 4 isolated [data-ds-sandbox] CSS blocks
  const sandboxSelectors = [
    "[data-ds-sandbox][data-ds-palette='cool'][data-ds-theme='light']",
    "[data-ds-sandbox][data-ds-palette='cool'][data-ds-theme='dark']",
    "[data-ds-sandbox][data-ds-palette='warm'][data-ds-theme='light']",
    "[data-ds-sandbox][data-ds-palette='warm'][data-ds-theme='dark']",
  ] as const;

  const requiredParityTokens = [
    '--editorial-btn-bg:',
    '--editorial-btn-fg:',
    '--editorial-accent-warm:',
    '--apple-success:',
    '--apple-warning:',
    '--apple-info:',
    '--apple-input-disabled-bg:',
    '--apple-focus-ring:',
    '--apple-error-ring:',
    '--shadow-apple-subtle:',
    '--shadow-apple-card:',
    '--shadow-apple-card-hover:',
    '--shadow-apple-pill:',
    '--shadow-apple-ios-bar:',
    '--shadow-apple-nav:',
    '--shadow-apple-modal:',
  ] as const;

  for (const selector of sandboxSelectors) {
    const startIdx = indexCss.indexOf(selector);
    assert.ok(startIdx !== -1, `Missing sandbox selector: ${selector}`);
    const endIdx = indexCss.indexOf('}', startIdx);
    const block = indexCss.slice(startIdx, endIdx + 1);
    for (const token of requiredParityTokens) {
      assert.ok(
        block.includes(token),
        `Sandbox ${selector} missing ${token}`,
      );
    }
  }

  // 2. Semantic status & editorial tokens exist on :root and .dark as well
  const rootBlock = indexCss.slice(indexCss.indexOf(':root {'), indexCss.indexOf('}', indexCss.indexOf(':root {')) + 1);
  const darkBlock = indexCss.slice(indexCss.indexOf('.dark {'), indexCss.indexOf('}', indexCss.indexOf('.dark {')) + 1);
  for (const statusToken of ['--editorial-btn-bg:', '--editorial-btn-fg:', '--editorial-accent-warm:', '--apple-success:', '--apple-warning:', '--apple-info:']) {
    assert.ok(rootBlock.includes(statusToken), `:root missing ${statusToken}`);
    assert.ok(darkBlock.includes(statusToken), `.dark missing ${statusToken}`);
  }

  // 3. Base h4 matches .type-headline on var(--font-sf-text)
  const h4Match = indexCss.match(/\bh4\s*\{([^}]+)\}/);
  assert.ok(h4Match, 'Missing base h4 rule in src/index.css');
  assert.ok(
    h4Match[1].includes('font-family: var(--font-sf-text)'),
    'Base h4 should use var(--font-sf-text) to match .type-headline (<20pt optical rule)',
  );

  // 4. Retained conventions did not introduce redundant CSS custom properties
  assert.equal(indexCss.includes('--font-sf-mono:'), false);
  assert.equal(indexCss.includes('--radius-sm:'), false);
  assert.equal(indexCss.includes('--container-editorial:'), false);

  // 5. Foundations catalog & gap ledger reflect 37 color tokens (31 core + 6 editorial) and 4 resolved + 3 retained decisions cleanly
  assert.equal(COLOR_TOKENS.length, 37);
  assert.equal(
    COLOR_TOKENS.filter((t) => t.sandboxParityGap).length,
    0,
  );
  assert.equal(
    ELEVATION_LEVELS.filter((e) => e.sandboxParityGap).length,
    0,
  );
  assert.equal(
    FOUNDATION_GAPS.filter((g) => g.resolution === 'fixed').length,
    4,
  );
  assert.equal(
    FOUNDATION_GAPS.filter((g) => g.resolution === 'retained').length,
    3,
  );
});

test('Cycle 2 Stage 3: Component Library catalog covers all 8 categories, complete 13-point documentation, verified source files, and valid CSS tokens', () => {
  const rootDir = path.resolve(import.meta.dirname, '../..');
  const indexCss = fs.readFileSync(path.join(rootDir, 'src/index.css'), 'utf8');

  // 1. All 8 categories (A–H) present and well-populated
  assert.equal(COMPONENT_CATEGORIES.length, 8);
  assert.deepEqual(
    COMPONENT_CATEGORIES.map((c) => c.code),
    ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  );

  const counts = getComponentCountsByCategory(COMPONENT_LIBRARY_ITEMS);
  for (const cat of COMPONENT_CATEGORIES) {
    assert.ok(
      counts[cat.id] >= 3,
      `Expected category ${cat.code} (${cat.id}) to document at least 3 components, got ${counts[cat.id]}`,
    );
  }

  // 2. Production vs Experimental honesty & Excluded ledger
  const productionItems = COMPONENT_LIBRARY_ITEMS.filter(
    (item) => item.status === 'production',
  );
  const experimentalItems = COMPONENT_LIBRARY_ITEMS.filter(
    (item) => item.status === 'experimental',
  );
  assert.equal(COMPONENT_LIBRARY_ITEMS.length, 59);
  assert.equal(productionItems.length, 58);
  assert.equal(experimentalItems.length, 1);
  assert.equal(EXCLUDED_COMPONENTS.length, 5);

  // 3. Every component satisfies 13-point documentation + real disk path + real CSS custom properties
  const seenIds = new Set<string>();
  for (const item of COMPONENT_LIBRARY_ITEMS) {
    assert.equal(seenIds.has(item.id), false, `Duplicate component id: ${item.id}`);
    seenIds.add(item.id);

    assert.ok(item.name.trim().length > 0, `${item.id} missing name`);
    assert.ok(item.purpose.trim().length > 15, `${item.id} missing purpose`);
    assert.ok(item.anatomy.length >= 2, `${item.id} missing anatomy`);
    assert.ok(item.variants.length >= 1, `${item.id} missing variants`);
    assert.ok(item.interactionStates.length >= 1, `${item.id} missing interactionStates`);
    assert.ok(item.behavior.trim().length > 15, `${item.id} missing behavior`);
    assert.ok(item.animation.trim().length > 10, `${item.id} missing animation`);
    assert.ok(
      item.responsiveBehavior.trim().length > 15,
      `${item.id} missing responsiveBehavior`,
    );
    assert.ok(item.accessibility.length >= 2, `${item.id} missing accessibility`);
    assert.ok(item.tokensUsed.length >= 2, `${item.id} missing tokensUsed`);
    assert.ok(item.usageGuidance.length >= 2, `${item.id} missing usageGuidance`);
    assert.ok(item.doDonts.length >= 1, `${item.id} missing doDonts`);
    assert.ok(
      item.implementation.exportName.trim().length > 0 &&
        item.implementation.snippet.trim().length > 0,
      `${item.id} missing implementation reference`,
    );

    const diskPath = path.join(rootDir, item.implementation.sourcePath);
    assert.ok(
      fs.existsSync(diskPath),
      `${item.id} references non-existent sourcePath: ${item.implementation.sourcePath}`,
    );

    for (const token of item.tokensUsed) {
      if (token.startsWith('--')) {
        assert.ok(
          indexCss.includes(`${token}:`),
          `${item.id} references CSS custom property not declared in src/index.css: ${token}`,
        );
      }
    }
  }

  // 4. Filter helper works accurately across category, status, and keyword query
  const onlyExperimental = filterComponentLibraryItems(COMPONENT_LIBRARY_ITEMS, {
    status: 'experimental',
  });
  assert.equal(onlyExperimental.length, 1);
  assert.equal(onlyExperimental[0].id, 'checkbox-radio-experimental');

  const audioMatches = filterComponentLibraryItems(COMPONENT_LIBRARY_ITEMS, {
    query: 'AudioWaveform',
  });
  assert.ok(audioMatches.some((item) => item.id === 'audio-player-waveform'));

  const cassetteMatches = filterComponentLibraryItems(COMPONENT_LIBRARY_ITEMS, {
    query: 'CassettePlayer',
  });
  assert.ok(cassetteMatches.some((item) => item.id === 'cassette-player'));

  const ipodMatches = filterComponentLibraryItems(COMPONENT_LIBRARY_ITEMS, {
    query: 'IPodPlayer',
  });
  assert.ok(ipodMatches.some((item) => item.id === 'ipod-player'));

  const readAloudMatches = filterComponentLibraryItems(COMPONENT_LIBRARY_ITEMS, {
    query: 'ReadAloudTranscript',
  });
  assert.ok(readAloudMatches.some((item) => item.id === 'read-aloud-transcript'));

  const topMeshMatches = filterComponentLibraryItems(COMPONENT_LIBRARY_ITEMS, {
    query: 'TopMeshGradient',
  });
  assert.ok(topMeshMatches.some((item) => item.id === 'top-mesh-gradient'));

  const warpTextMatches = filterComponentLibraryItems(COMPONENT_LIBRARY_ITEMS, {
    query: 'WarpText',
  });
  assert.ok(warpTextMatches.some((item) => item.id === 'warp-text'));

  const archTransitionMatches = filterComponentLibraryItems(
    COMPONENT_LIBRARY_ITEMS,
    {
      query: 'ArchitecturalPageTransition',
    },
  );
  assert.ok(
    archTransitionMatches.some(
      (item) => item.id === 'architectural-page-transition',
    ),
  );

  const preloaderMatches = filterComponentLibraryItems(COMPONENT_LIBRARY_ITEMS, {
    query: 'ApplePreloader',
  });
  assert.ok(preloaderMatches.some((item) => item.id === 'apple-preloader'));

  const haloMatches = filterComponentLibraryItems(COMPONENT_LIBRARY_ITEMS, {
    query: 'runFullPageHaloTransition',
  });
  assert.ok(haloMatches.some((item) => item.id === 'halo-page-transition'));

  const navOnly = filterComponentLibraryItems(COMPONENT_LIBRARY_ITEMS, {
    categoryId: 'navigation',
    status: 'production',
  });
  assert.equal(navOnly.length, counts.navigation);
});

test('Cycle 2 Final — Workstream A: Interaction states (10), behaviour patterns (9), motion layers (4), CSS generator, and icon/sound specs', () => {
  const rootDir = path.resolve(import.meta.dirname, '../..');
  const indexCss = fs.readFileSync(path.join(rootDir, 'src/index.css'), 'utf8');

  // 1. All 10 interaction states present with valid CSS tokens
  assert.equal(INTERACTION_STATES_REFERENCE.length, 10);
  assert.deepEqual(
    INTERACTION_STATES_REFERENCE.map((s) => s.id),
    [
      'default',
      'hover',
      'focus-visible',
      'pressed',
      'active',
      'selected',
      'disabled',
      'loading',
      'error',
      'success',
    ],
  );
  for (const st of INTERACTION_STATES_REFERENCE) {
    for (const tok of st.tokens) {
      assert.ok(
        indexCss.includes(`${tok}:`),
        `Interaction state ${st.id} references missing CSS token: ${tok}`,
      );
    }
  }

  // 2. All 9 interaction patterns reference real files on disk
  assert.equal(INTERACTION_PATTERNS_CATALOG.length, 9);
  for (const pat of INTERACTION_PATTERNS_CATALOG) {
    assert.ok(pat.sourceFiles.length >= 1);
    for (const file of pat.sourceFiles) {
      assert.ok(
        fs.existsSync(path.join(rootDir, file)),
        `Interaction pattern ${pat.id} references missing file: ${file}`,
      );
    }
  }

  // 3. Motion layers (4), vocabulary, playground specimens (5), icon scale (6), sound policy (4)
  assert.equal(MOTION_LAYERS.length, 4);
  assert.equal(
    MOTION_LAYERS.find((l) => l.id === 'ambient')?.status,
    'experimental',
  );
  assert.ok(MOTION_VOCABULARY.length >= 10);
  assert.equal(MOTION_PLAYGROUND_SPECIMENS.length, 5);
  assert.equal(ICON_SIZE_SCALE.length, 6);
  assert.equal(ICON_DESIGN_SPECS.length, 4);
  assert.equal(SOUND_POLICY_SPECS.length, 4);

  // 4. Material System Matrix separates production vs experimental honestly
  assert.equal(MATERIAL_SYSTEM_MATRIX.length, 10);
  assert.equal(
    MATERIAL_SYSTEM_MATRIX.filter((m) => m.status === 'production').length,
    7,
  );
  assert.equal(
    MATERIAL_SYSTEM_MATRIX.filter((m) => m.status === 'experimental').length,
    3,
  );
  assert.equal(MATERIAL_PERFORMANCE_GUIDANCE.length, 4);

  // 5. generateEffectTrackCss produces valid copyable CSS for all 7 tracks (enabled & disabled)
  const defaults = createDefaultEffectsConfig();
  for (const track of EFFECT_TRACKS) {
    const enabledCss = generateEffectTrackCss(
      track,
      { ...defaults[track.id], enabled: true },
      'light',
      'cool',
    );
    assert.ok(enabledCss.includes('{'), `Expected CSS rule for enabled track ${track.id}`);
    const disabledCss = generateEffectTrackCss(
      track,
      { ...defaults[track.id], enabled: false },
      'dark',
      'warm',
    );
    assert.ok(disabledCss.includes('Disabled'), `Expected disabled comment for ${track.id}`);
  }
});

test('Cycle 2 Final — Workstream B: Experiments CRUD, snapshots, diff, safe auto-checkpoint restore, scoped JSON isolation & Decision Log linking', () => {
  assert.equal(EXPERIMENT_CATEGORIES.length, 8);
  assert.equal(EXPERIMENT_STATUSES.length, 5);

  const seed = createSeedExperiments();
  assert.equal(seed.length, 6);

  // Create
  const { nextExperiments: withCreated, created } = createExperiment(
    seed,
    {
      name: 'Pull Quote Typographic Offset',
      shortDescription: 'Test subtle 16px indentation on case study pull quotes.',
      category: 'typography',
      systemArea: 'Foundations · Typography',
      rationale: 'Verify scanning clarity inside 60ch prose.',
      specimenType: 'editorial-measure',
    },
    '2026-11-25T10:00:00.000Z',
  );
  assert.equal(withCreated.length, 7);
  assert.equal(created.snapshots.length, 1);
  assert.equal(created.snapshots[0].versionLabel, 'v1');

  // Update working parameters & capture v2 snapshot
  const updated = updateExperiment(
    withCreated,
    created.id,
    { parameters: { ...created.parameters, measureCh: 64 } },
    '2026-11-25T10:05:00.000Z',
  );
  const { nextExperiments: withV2, snapshot: v2 } = captureExperimentSnapshot(
    updated,
    created.id,
    'Widened trial measure to 64ch',
    '2026-11-25T10:06:00.000Z',
  );
  assert.ok(v2);
  assert.equal(v2.versionLabel, 'v2');

  // Diff v1 vs v2
  const expNow = withV2.find((e) => e.id === created.id)!;
  const diff = diffExperimentSnapshots(expNow.snapshots[0], expNow.snapshots[1]);
  const measureRow = diff.find((r) => r.key === 'measureCh');
  assert.ok(measureRow);
  assert.equal(measureRow.beforeValue, '60');
  assert.equal(measureRow.afterValue, '64');
  assert.equal(measureRow.changed, true);

  // Modify working params without snapshotting, then restore v1 -> must auto-create checkpoint v3
  const dirty = updateExperiment(
    withV2,
    created.id,
    { parameters: { ...expNow.parameters, measureCh: 68 } },
    '2026-11-25T10:07:00.000Z',
  );
  const restored = restoreExperimentSnapshot(
    dirty,
    created.id,
    expNow.snapshots[0].id,
    '2026-11-25T10:08:00.000Z',
  );
  assert.equal(restored.createdCheckpoint, true);
  assert.equal(restored.restored?.versionLabel, 'v1');
  const afterRestore = restored.nextExperiments.find((e) => e.id === created.id)!;
  assert.equal(afterRestore.parameters.measureCh, 60);
  assert.equal(afterRestore.snapshots.length, 3);
  assert.ok(afterRestore.snapshots[2].changeNote.includes('Auto-checkpoint'));

  // Duplicate & delete
  const { nextExperiments: withDup, duplicated } = duplicateExperiment(
    restored.nextExperiments,
    created.id,
  );
  assert.ok(duplicated);
  assert.equal(withDup.length, 8);
  const afterDelete = deleteExperiment(withDup, duplicated.id);
  assert.equal(afterDelete.length, 7);

  // Scoped JSON round-trip & strict cross-domain rejection
  const expJson = serializeExperimentsJson(afterDelete);
  const parsedExp = parseImportedExperimentsJson(expJson);
  assert.equal(parsedExp.ok, true);
  if (parsedExp.ok) {
    assert.equal(parsedExp.experiments.length, 7);
    const merged = mergeImportedExperiments(seed, [created], 'merge');
    assert.equal(merged.length, 7);
    const replaced = mergeImportedExperiments(seed, [created], 'replace');
    assert.equal(replaced.length, 1);
  }

  // Decision Log JSON must be rejected by Experiments importer, and Experiments JSON rejected by Decision Log importer
  const decisionEntries = upsertDecisionEntry([], {
    subjectType: 'experiment',
    subjectId: created.id,
    experimentId: created.id,
    title: created.name,
    variantLabel: 'v2',
    status: 'approved',
    paletteContext: 'cool',
    themeContext: 'light',
    parameters: { measureCh: 64 },
    rationale: 'Approved for evaluation',
  });
  assert.equal(decisionEntries[0].experimentId, created.id);
  const linked = linkExperimentToDecision(afterDelete, created.id, decisionEntries[0].id);
  assert.equal(linked.find((e) => e.id === created.id)?.linkedDecisionId, decisionEntries[0].id);

  const md = generateTokenPromotionMarkdown(decisionEntries);
  assert.ok(md.includes('Linked Experiment'));

  const decisionJson = serializeDecisionLogJson(decisionEntries);
  const wrongIntoExp = parseImportedExperimentsJson(decisionJson);
  assert.equal(wrongIntoExp.ok, false);

  const wrongIntoDecisions = parseImportedDecisionLogJson(expJson);
  assert.equal(wrongIntoDecisions.ok, false);
});

test('Cycle 2 Final — Workstream C: Patterns (12), Page Templates (6), Documentation Hub (15) with real files & valid tokens', () => {
  const rootDir = path.resolve(import.meta.dirname, '../..');
  const indexCss = fs.readFileSync(path.join(rootDir, 'src/index.css'), 'utf8');

  // 1. Patterns: 12 total, 10 production, 2 proposed (Before/After + Testimonials)
  assert.equal(PATTERN_LIBRARY_ITEMS.length, 12);
  assert.equal(
    PATTERN_LIBRARY_ITEMS.filter((p) => p.maturity === 'production').length,
    10,
  );
  assert.deepEqual(
    PATTERN_LIBRARY_ITEMS.filter((p) => p.maturity === 'proposed').map((p) => p.id),
    ['before-after-comparisons', 'testimonials'],
  );

  for (const pat of PATTERN_LIBRARY_ITEMS) {
    assert.ok(pat.purpose.length > 15);
    assert.ok(pat.componentComposition.length >= 2);
    assert.ok(pat.doDonts.length >= 1);
    assert.ok(
      fs.existsSync(path.join(rootDir, pat.sourceReference)),
      `Pattern ${pat.id} references missing file: ${pat.sourceReference}`,
    );
    for (const tok of pat.tokens) {
      assert.ok(
        indexCss.includes(`${tok}:`),
        `Pattern ${pat.id} references missing CSS token: ${tok}`,
      );
    }
  }

  // 2. Page Templates: 7 blueprints with real source files & valid tokens
  assert.equal(PAGE_TEMPLATES_CATALOG.length, 7);
  for (const tpl of PAGE_TEMPLATES_CATALOG) {
    assert.ok(tpl.sectionHierarchy.length >= 3);
    assert.ok(
      fs.existsSync(path.join(rootDir, tpl.sourceFile)),
      `Template ${tpl.id} references missing file: ${tpl.sourceFile}`,
    );
    for (const tok of tpl.tokens) {
      assert.ok(
        indexCss.includes(`${tok}:`),
        `Template ${tpl.id} references missing CSS token: ${tok}`,
      );
    }
  }

  // 3. Documentation Hub indexes all 17 other Studio routes with valid files and working search helper
  assert.equal(DOCUMENTATION_HUB_INDEX.length, 17);
  for (const doc of DOCUMENTATION_HUB_INDEX) {
    assert.ok(doc.sourcePointers.length >= 1);
    for (const src of doc.sourcePointers) {
      assert.ok(
        fs.existsSync(path.join(rootDir, src)),
        `Doc Hub entry ${doc.id} references missing file: ${src}`,
      );
    }
  }

  const expDocs = searchDocumentationHub(DOCUMENTATION_HUB_INDEX, {
    maturity: 'experimental',
  });
  assert.deepEqual(
    expDocs.map((d) => d.id),
    ['effects', 'experiments'],
  );

  const motionSearch = searchDocumentationHub(DOCUMENTATION_HUB_INDEX, {
    query: 'springs',
  });
  assert.ok(motionSearch.some((d) => d.id === 'motion'));
});

test('Chapter Scrubber TOC: resolveActiveSectionId tracks downward, upward, tall, and bottom sections accurately', () => {
  // 1. At top of page (still above first section in hero): defaults to first section
  assert.equal(
    resolveActiveSectionId({
      headerOffsetPx: 80,
      viewportHeight: 900,
      sections: [
        { id: 'overview', top: 480, bottom: 920, isIntersecting: false },
        { id: 'challenge', top: 1020, bottom: 1600, isIntersecting: false },
        { id: 'understanding', top: 1700, bottom: 2300, isIntersecting: false },
      ],
    }),
    'overview',
  );

  // 2. Scrolling down: both overview and challenge intersect, challenge crosses anchorY (306)
  assert.equal(
    resolveActiveSectionId({
      headerOffsetPx: 80,
      viewportHeight: 900,
      sections: [
        { id: 'overview', top: -240, bottom: 220, isIntersecting: true },
        { id: 'challenge', top: 280, bottom: 960, isIntersecting: true },
        { id: 'understanding', top: 1060, bottom: 1700, isIntersecting: false },
      ],
    }),
    'challenge',
  );

  // 3. Scrolling back UP: challenge drops below anchorY while overview re-enters
  assert.equal(
    resolveActiveSectionId({
      headerOffsetPx: 80,
      viewportHeight: 900,
      sections: [
        { id: 'overview', top: -120, bottom: 320, isIntersecting: true },
        { id: 'challenge', top: 380, bottom: 1060, isIntersecting: true },
        { id: 'understanding', top: 1160, bottom: 1800, isIntersecting: false },
      ],
    }),
    'overview',
  );

  // 4. Tall section occupying full viewport height
  assert.equal(
    resolveActiveSectionId({
      headerOffsetPx: 80,
      viewportHeight: 900,
      sections: [
        { id: 'overview', top: -2100, bottom: -1600, isIntersecting: false },
        { id: 'solution', top: -800, bottom: 1400, isIntersecting: true },
        { id: 'reflections', top: 1500, bottom: 1900, isIntersecting: false },
      ],
    }),
    'solution',
  );

  // 5. Short final section at page bottom
  assert.equal(
    resolveActiveSectionId({
      headerOffsetPx: 80,
      viewportHeight: 900,
      isAtPageBottom: true,
      sections: [
        { id: 'solution', top: -600, bottom: 420, isIntersecting: true },
        { id: 'reflections', top: 500, bottom: 860, isIntersecting: false },
      ],
    }),
    'reflections',
  );
});

test('ReadAloud sentence & word timing helpers handle decimals, abbreviations, and two-way seek ratios', () => {
  const sample =
    'Dr. Patel measured a 2.5m aisle clearance (e.g. for wheelchair load-in) in v1.2! Did the team approve it? Yes, they shipped it immediately.';
  const sentences = splitTextIntoSentences(sample);

  assert.equal(sentences.length, 3);
  assert.ok(sentences[0].text.includes('2.5m') && sentences[0].text.includes('v1.2!'));
  assert.equal(sentences[1].text, 'Did the team approve it?');
  assert.equal(sentences[2].text, 'Yes, they shipped it immediately.');
  assert.equal(sentences[0].startRatio, 0);
  assert.equal(sentences[sentences.length - 1].endRatio, 1);

  const midSecondRatio =
    (sentences[1].startRatio + sentences[1].endRatio) / 2;
  const resolvedMid = resolveSentenceAtRatio(sentences, midSecondRatio);
  assert.ok(resolvedMid);
  assert.equal(resolvedMid.sentenceIndex, 1);
  assert.ok(resolvedMid.sentenceProgress > 0.3 && resolvedMid.sentenceProgress < 0.7);
  assert.ok(resolvedMid.wordIndex >= 1 && resolvedMid.wordIndex < sentences[1].words.length);

  const seekTarget = resolveRatioForSentence(sentences, 2);
  assert.equal(seekTarget, sentences[2].startRatio);
  const resolvedSeek = resolveSentenceAtRatio(sentences, seekTarget);
  assert.ok(resolvedSeek);
  assert.equal(resolvedSeek.sentenceIndex, 2);
  assert.equal(resolvedSeek.wordIndex, 0);

  const clampedEnd = resolveSentenceAtRatio(sentences, 1.4);
  assert.ok(clampedEnd);
  assert.equal(clampedEnd.sentenceIndex, 2);
});

test('TopMeshGradient presets and normalizeTopMeshConfig clamp values and sanitize hex colors safely', () => {
  assert.ok(TOP_MESH_PRESETS.length >= 5);
  assert.equal(DEFAULT_TOP_MESH_CONFIG.colors.length, 4);

  const normalized = normalizeTopMeshConfig({
    presetId: 'custom',
    colors: ['#abc', 'not-a-color', '#123456', '#FfEeDd'],
    intensity: 2.5,
    chroma: 2.0,
    heightPx: 40,
    spread: 3.1,
    fadePoint: 0.1,
    speed: -1,
  });

  assert.deepEqual(normalized.colors, [
    '#AABBCC',
    DEFAULT_TOP_MESH_CONFIG.colors[1],
    '#123456',
    '#FFEEDD',
  ]);
  assert.equal(normalized.intensity, 0.55);
  assert.equal(normalized.chroma, 1.4);
  assert.equal(normalized.heightPx, 180);
  assert.equal(normalized.spread, 1.45);
  assert.equal(normalized.fadePoint, 0.4);
  assert.equal(normalized.speed, 0);

  assert.equal(hexToRgba('#4CACFF', 0.25, 1), 'rgba(76, 172, 255, 0.250)');
});

test('ArchitecturalPageTransition 8-step timeline, staggered stroke specs, and scrub ramps behave deterministically', () => {
  assert.equal(ARCHITECTURAL_TRANSITION_PHASES.length, 8);
  assert.ok(ARCHITECTURAL_DATUM_LINES.length >= 12);
  assert.ok(ARCHITECTURAL_ARCS.length >= 8);
  assert.ok(ARCHITECTURAL_NODES.length >= 4);

  // Swap happens only after charcoal veil covers the screen (~280ms)
  assert.ok(ARCHITECTURAL_SWAP_AT_MS >= 280);
  assert.ok(ARCHITECTURAL_SWAP_AT_MS < ARCHITECTURAL_TOTAL_DURATION_MS);

  // Speed scaling preserves calm 0.5x slow inspection
  assert.equal(scaleTransitionMs(1000, 1), 1000);
  assert.equal(scaleTransitionMs(1000, 0.5), 2000);

  // Phase progression
  assert.equal(getArchitecturalPhaseAtElapsed(40).step, 1);
  assert.equal(getArchitecturalPhaseAtElapsed(360).step, 4);
  assert.equal(getArchitecturalPhaseAtElapsed(1300).step, 7);
  assert.equal(getArchitecturalPhaseAtElapsed(1650).step, 8);

  // Veil fades 0 -> 1 -> hold -> 0
  assert.equal(computeArchitecturalOverlayOpacity(0), 0);
  assert.equal(computeArchitecturalOverlayOpacity(500), 1);
  assert.equal(computeArchitecturalOverlayOpacity(ARCHITECTURAL_TOTAL_DURATION_MS), 0);

  // Wordmark reveals faintly in step 3, strengthens in step 6
  assert.equal(computeArchitecturalWordmarkOpacity(100), 0);
  assert.equal(computeArchitecturalWordmarkOpacity(580), 0.16);
  assert.ok(computeArchitecturalWordmarkOpacity(1220) >= 0.95);

  // Stroke dashoffset sweeps from 102 down to 0
  assert.equal(computeStrokeScrubOffset(200, 320, 440), 102);
  const midStroke = computeStrokeScrubOffset(540, 320, 440);
  assert.ok(midStroke > 0 && midStroke < 102);
  assert.equal(computeStrokeScrubOffset(900, 320, 440), 0);
});

test('Category filter labels and project card categories are streamlined to Web, SaaS, Mobile, and Brand', () => {
  const allowedCardLabels = new Set(['Web', 'SaaS', 'Mobile', 'Brand']);
  const relatedFromStallSync = getRelatedProjects(PROJECTS, 'stallsync', 6);
  const reasons = relatedFromStallSync.map((r) => r.reason).join(' | ');
  assert.ok(!/Web Design|Web App|Mobile App|Brand Identity/.test(reasons));

  for (const project of PROJECTS) {
    const categories = project.cardCategories ?? [];
    assert.ok(
      categories.length > 0,
      `${project.slug} must expose cardCategories`,
    );
    for (const label of categories) {
      assert.ok(
        allowedCardLabels.has(label),
        `${project.slug} card category "${label}" must be one of Web, SaaS, Mobile, Brand`,
      );
    }
  }
});

test('ReadAloud parts segments and timeline sentence windows stay 1:1 and monotonic across all case studies and design notes', () => {
  for (const project of PROJECTS) {
    for (const depth of ['skim', 'full'] as const) {
      const segments = buildCaseStudyNarrationSegments(project, depth);
      const timeline = buildNarrationTimeline(segments);
      const windows = buildTimelineSentences(timeline);

      let expectedCount = 0;
      for (const seg of segments) {
        const split = splitSegmentIntoSentences(seg);
        assert.equal(
          split.length,
          seg.sentenceCount,
          `${project.slug} (${depth}) segment ${seg.id} sentenceCount mismatch`,
        );
        expectedCount += seg.sentenceCount;
      }

      assert.equal(windows.length, expectedCount);
      assert.equal(windows[0].startSec, 0);
      assert.equal(
        windows[windows.length - 1].endSec,
        timeline.totalDurationSec,
      );

      for (let i = 0; i < windows.length; i += 1) {
        const win = windows[i];
        assert.equal(win.globalSentenceIndex, i);
        assert.ok(win.endSec >= win.startSec);
        if (i > 0) {
          assert.ok(
            win.startSec >= windows[i - 1].endSec - 1e-9,
            `${project.slug} (${depth}) sentence window ${i} overlaps backward`,
          );
        }

        const midSec = (win.startSec + win.endSec) / 2;
        const resolved = resolveSentencePositionAtTime(timeline, windows, midSec);
        assert.ok(resolved);
        assert.equal(resolved.segmentId, win.segmentId);
        assert.equal(resolved.sentenceIndex, win.sentenceIndex);
        assert.equal(resolved.globalSentenceIndex, i);
      }
    }
  }

  for (const note of JOURNAL_NOTES) {
    const segments = note.sections.map((section) =>
      buildNarrationPartsSegment({
        id: section.id,
        num: section.num,
        title: section.heading,
        parts: [
          { key: 'heading', text: section.heading },
          ...section.paragraphs.map((text, idx) => ({ key: `p-${idx}`, text })),
          ...(section.callout ? [{ key: 'callout', text: section.callout }] : []),
        ],
      }),
    );
    const timeline = buildNarrationTimeline(segments);
    const windows = buildTimelineSentences(timeline);
    const totalExpected = segments.reduce((sum, s) => sum + s.sentenceCount, 0);

    assert.equal(windows.length, totalExpected);
    assert.equal(windows[0].startSec, 0);
    assert.equal(windows[windows.length - 1].endSec, timeline.totalDurationSec);
  }
});

test('Apple Preloader Playground: 6 variants, config normalization, pure-easing math & warmup coordinator fail-safe', async () => {
  // 1. All 6 variants and 3 easing curves exist cleanly
  assert.equal(PRELOADER_VARIANTS.length, 6);
  assert.equal(PRELOADER_EASINGS.length, 3);
  assert.deepEqual(
    PRELOADER_VARIANTS.map((v) => v.id),
    [
      'optical-focus',
      'typographic-aperture',
      'horizon-silk',
      'squircle-morph',
      'atmospheric-wash',
      'greeting-wheel',
    ],
  );

  // 1b. Multilingual Greeting Wheel state, Light/Dark C1 optical falloff & bilingual subtext
  assert.deepEqual(GREETING_WHEEL_WORDS, [
    'नमस्ते',
    'నమస్కారం',
    'Hello',
    'Shubhodayam',
  ]);
  const wheelStart = computeGreetingWheelState(0, 0.72, false);
  const wheelMid = computeGreetingWheelState(0.36, 0.72, false);
  const wheelLanded = computeGreetingWheelState(0.68, 0.72, false);
  const wheelExit = computeGreetingWheelState(1, 0.72, false);
  const wheelReduced = computeGreetingWheelState(0.4, 0.72, true);
  assert.equal(wheelStart.scrollSlot, 0); // starts on नमस्ते
  assert.equal(wheelStart.subtextOpacity, 0);
  assert.ok(wheelMid.scrollSlot > 0 && wheelMid.scrollSlot < 3);
  assert.equal(wheelLanded.scrollSlot, 3); // lands on Shubhodayam
  assert.ok(wheelLanded.subtextOpacity > 0.9);
  assert.equal(wheelExit.overlayOpacity, 0);
  assert.ok(wheelExit.exitDriftVh < 0 && wheelExit.exitBlurPx > 0);
  assert.equal(wheelReduced.scrollSlot, 3); // stationary Shubhodayam finale
  assert.equal(wheelReduced.subtextOpacity, 1);

  const centerDark = computeGreetingSlotStyle(0, false);
  const centerLight = computeGreetingSlotStyle(0, true);
  const nearStyle = computeGreetingSlotStyle(1, false);
  const farStyle = computeGreetingSlotStyle(2.5, false);
  assert.equal(centerDark.blurPx, 0);
  assert.equal(centerDark.scale, 1);
  assert.ok(centerLight.opacity > centerDark.opacity);
  assert.ok(nearStyle.blurPx > 0 && nearStyle.opacity < centerDark.opacity && nearStyle.scale < 1);
  assert.equal(farStyle.opacity, 0);

  // 2. normalizePreloaderConfig clamps unsafe values and falls back on unknown IDs
  const sanitized = normalizePreloaderConfig({
    variant: 'unknown-variant' as never,
    easing: 'bad-easing' as never,
    appearance: 'neon-pink' as never,
    minDurationMs: 120,
    exitDurationMs: 1800,
    maxTimeoutMs: 500,
    wordmarkText: '   ',
    greetingSubtext: '   ',
  });
  assert.equal(sanitized.variant, DEFAULT_PRELOADER_CONFIG.variant);
  assert.equal(sanitized.easing, DEFAULT_PRELOADER_CONFIG.easing);
  assert.equal(sanitized.appearance, 'auto');
  assert.equal(sanitized.minDurationMs, 400);
  assert.equal(sanitized.exitDurationMs, 1400);
  assert.ok(sanitized.maxTimeoutMs >= sanitized.minDurationMs + 300);
  assert.equal(sanitized.wordmarkText, DEFAULT_PRELOADER_CONFIG.wordmarkText);
  assert.equal(sanitized.greetingSubtext, 'శుభోదయం · IYKYK');

  // 3. Cubic-bezier evaluator stays bounded and monotonic from 0 -> 1
  const appleTuple = PRELOADER_EASINGS[0].tuple;
  assert.equal(evaluateCubicBezier(0, appleTuple), 0);
  assert.equal(evaluateCubicBezier(1, appleTuple), 1);
  const early = evaluateCubicBezier(0.2, appleTuple);
  const late = evaluateCubicBezier(0.8, appleTuple);
  assert.ok(early > 0 && early < late && late < 1);

  // 4. All 5 variants settle cleanly at timeline=1 and collapse motion cleanly under reducedMotion
  for (const variant of PRELOADER_VARIANTS) {
    const startFrame = computePreloaderFrameState({
      variant: variant.id,
      easing: 'apple-decel',
      timelineRatio: 0,
      splitRatio: 0.65,
      reducedMotion: false,
    });
    const endFrame = computePreloaderFrameState({
      variant: variant.id,
      easing: 'apple-decel',
      timelineRatio: 1,
      splitRatio: 0.65,
      reducedMotion: false,
    });
    assert.equal(startFrame.completed, false);
    assert.equal(endFrame.completed, true);
    assert.equal(endFrame.overlayOpacity, 0);
    assert.equal(endFrame.underlayScale, 1);

    const reducedFrame = computePreloaderFrameState({
      variant: variant.id,
      easing: 'apple-decel',
      timelineRatio: 0.3,
      splitRatio: 0.65,
      reducedMotion: true,
    });
    assert.equal(reducedFrame.backdropBlurPx, 0);
    assert.equal(reducedFrame.underlayScale, 1);
    assert.equal(reducedFrame.underlayTranslateYPx, 0);
  }

  // 5. Warmup coordinator invokes registered route loaders and enforces fail-safe ceiling
  let warmed = false;
  const unregister = registerRoutePreloader(async () => {
    warmed = true;
  });

  const normalSnap = await new Promise<ReturnType<typeof Object> & { settled: boolean; timedOut: boolean; progress: number }>((resolve) => {
    const stop = startPreloaderWarmup({
      config: {
        ...DEFAULT_PRELOADER_CONFIG,
        minDurationMs: 40,
        maxTimeoutMs: 400,
        warmupHeroMedia: false,
        warmupRoutes: true,
      },
      networkSim: 'cached',
      onUpdate: (snap) => {
        if (snap.settled) {
          stop();
          resolve(snap);
        }
      },
    });
  });
  unregister();
  assert.equal(warmed, true);
  assert.equal(normalSnap.settled, true);
  assert.equal(normalSnap.timedOut, false);
  assert.equal(normalSnap.progress, 1);

  // Simulated stalled route promise unlocks cleanly at maxTimeoutMs ceiling
  const timeoutSnap = await new Promise<{ settled: boolean; timedOut: boolean }>((resolve) => {
    const stop = startPreloaderWarmup({
      config: {
        ...DEFAULT_PRELOADER_CONFIG,
        minDurationMs: 25,
        maxTimeoutMs: 80,
        warmupHeroMedia: false,
        warmupRoutes: true,
      },
      routePreloadersOverride: [() => new Promise(() => {})],
      onUpdate: (snap) => {
        if (snap.settled) {
          stop();
          resolve(snap);
        }
      },
    });
  });
  assert.equal(timeoutSnap.settled, true);
  assert.equal(timeoutSnap.timedOut, true);
});

test('Cloud Atlas: 8 presets (incl. Portfolio Default), 21+ prop bounds clamping, sky gradient & normalized RGB', () => {
  assert.equal(CLOUD_ATLAS_PRESETS.length, 8);
  assert.deepEqual(
    CLOUD_ATLAS_PRESETS.map((p) => p.id),
    ['portfolio-hero', 'dusk', 'daylight', 'night', 'lavender', 'blush', 'sunset', 'storm'],
  );

  // Portfolio Default matches the exact hero configuration + soft UI fade
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.presetId, 'portfolio-hero');
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.height, 0.8);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.coverage, 0.5);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.density, 0.36);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.scale, 0.75);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.towers, 0);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.wind, -2);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.billow, 3);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.speed, 0.35);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.resolution, 1);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.cursorStrength, 0.2);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.cursorRadius, 0.07);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.seed, 2);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.fadeToPage, true);
  assert.equal(DEFAULT_CLOUD_ATLAS_CONFIG.fadeStrength, 1);

  // Dusk & Storm presets carry their specific signatures
  const dusk = getCloudAtlasPresetConfig('dusk');
  assert.deepEqual(dusk.colors, ['#6D5BC0', '#3A2E7A']);
  assert.equal(dusk.backgroundColor, '#0a0a0a');
  const storm = getCloudAtlasPresetConfig('storm');
  assert.equal(storm.height, 1.1);
  assert.equal(storm.coverage, 0.6);
  assert.equal(storm.opacity, 0.75);

  // Out-of-bounds sliders and malformed hex inputs normalize cleanly
  const clamped = normalizeCloudAtlasConfig({
    presetId: 'unknown' as never,
    colors: ['#fff', 'bad-hex'],
    backgroundColor: '  transparent ',
    skyStrength: 2.5,
    fadeStrength: -0.4,
    height: 9.9,
    coverage: -1,
    density: 5,
    scale: 0.01,
    towers: 99,
    opacity: 4,
    wind: -10,
    billow: 9,
    speed: 10,
    resolution: 0.02,
    cursorStrength: 10,
    cursorRadius: 2,
    seed: -5,
  });
  assert.equal(clamped.colors[0], '#FFFFFF');
  assert.equal(clamped.colors[1], DEFAULT_CLOUD_ATLAS_CONFIG.colors[1]);
  assert.equal(clamped.backgroundColor, 'transparent');
  assert.equal(clamped.skyStrength, 1);
  assert.equal(clamped.fadeStrength, 0);
  assert.equal(clamped.height, 1.4);
  assert.equal(clamped.coverage, 0);
  assert.equal(clamped.density, 0.9);
  assert.equal(clamped.scale, 0.4);
  assert.equal(clamped.towers, 2.5);
  assert.equal(clamped.opacity, 1);
  assert.equal(clamped.wind, -2);
  assert.equal(clamped.billow, 3);
  assert.equal(clamped.speed, 3);
  assert.equal(clamped.resolution, 0.15);
  assert.equal(clamped.cursorStrength, 3);
  assert.equal(clamped.cursorRadius, 0.4);
  assert.equal(clamped.seed, 0);

  const [r, g, b] = hexToNormalizedRgb('#6D5BC0');
  assert.ok(r > 0.42 && r < 0.44);
  assert.ok(g > 0.35 && g < 0.37);
  assert.ok(b > 0.74 && b < 0.76);
});

test('StallSync Brand V2 route & SEO resolve independently without altering original /work/stallsync-brand', () => {
  const v2Route = parseRoute('/work/stallsync-brand-v2');
  assert.deepEqual(v2Route, { page: 'stallsync-brand-v2' });

  const originalRoute = parseRoute('/work/stallsync-brand');
  assert.deepEqual(originalRoute, { page: 'case-study', slug: 'stallsync-brand' });
  assert.ok(getProjectBySlug(PROJECTS, 'stallsync-brand'));
  assert.equal(getProjectBySlug(PROJECTS, 'stallsync-brand-v2'), undefined);

  const seo = resolveRouteSeo({
    route: v2Route,
    notes: JOURNAL_NOTES,
    origin: 'https://rohitsai.design',
  });
  assert.equal(seo.canonicalPath, '/work/stallsync-brand-v2');
  assert.equal(seo.robots, 'noindex, follow');
  assert.ok(seo.title.includes('Visual Identity for StallSync'));

  // Verify every curated asset referenced by V2 exists on disk
  const rootDir = path.resolve(import.meta.dirname, '../..');
  const mediaPaths = [
    STALLSYNC_V2_META.cover.src,
    ...STALLSYNC_V2_ASSETS.typographyFrames,
    STALLSYNC_V2_ASSETS.conceptReveal.src,
    STALLSYNC_V2_ASSETS.logoGrid.src,
    STALLSYNC_V2_ASSETS.vectorMotionGif.src,
    STALLSYNC_V2_ASSETS.lockupMatrix.src,
    STALLSYNC_V2_ASSETS.lockupPrimary.src,
    STALLSYNC_V2_ASSETS.lockupAlt.src,
    STALLSYNC_V2_ASSETS.lockupTagline.src,
    STALLSYNC_V2_ASSETS.lockupVertical.src,
    STALLSYNC_V2_ASSETS.typographySpecimen.src,
    STALLSYNC_V2_ASSETS.typographyMotion.src,
    STALLSYNC_V2_ASSETS.patternCanopy.src,
    STALLSYNC_V2_ASSETS.patternDiamond.src,
    STALLSYNC_V2_ASSETS.appIconTile.src,
    STALLSYNC_V2_ASSETS.appIconDock.src,
    STALLSYNC_V2_ASSETS.appDrawerMobile.src,
    STALLSYNC_V2_ASSETS.browserFavicon.src,
    STALLSYNC_V2_ASSETS.festiveIcons.src,
    STALLSYNC_V2_ASSETS.capCrown.src,
    STALLSYNC_V2_ASSETS.capHardware.src,
    STALLSYNC_V2_ASSETS.capInUse.src,
    STALLSYNC_V2_ASSETS.businessCards.src,
    STALLSYNC_V2_ASSETS.organizerPush.src,
    STALLSYNC_V2_ASSETS.campaignHost.src,
    STALLSYNC_V2_ASSETS.campaignVendor.src,
  ];
  for (const src of mediaPaths) {
    const filePath = path.join(rootDir, src.replace(/^\//, ''));
    assert.equal(
      fs.existsSync(filePath),
      true,
      `Missing StallSync V2 image on disk: ${src}`,
    );
  }
});

test('Match Cut Studio: cover math, rotated drag delta, edge exposure clamp, and GIF89a export', () => {
  // Cover sizing fills wider or taller image accurately
  const wide = computeCoverSize(2000, 1000, 400, 500);
  assert.equal(wide.baseH, 500);
  assert.equal(wide.baseW, 1000);

  // Dragging at 90deg rotates pointer delta inversely to stay cursor-locked
  const delta90 = pointerDeltaToFrameOffset(100, 0, 100, 100, 1, 90);
  assert.ok(Math.abs(delta90.dxPct) < 1e-6);
  assert.ok(Math.abs(delta90.dyPct + 100) < 1e-6);

  // Edge coverage catches exposed edge when zoomed < 1 and proposes safe cover scale
  const cov = checkFrameEdgeCoverage(
    { naturalWidth: 1000, naturalHeight: 1000, x: 40, y: 0, scale: 0.9, rotate: 0 },
    '4:5',
  );
  assert.equal(cov.isExposed, true);
  assert.ok(cov.safeScale >= 1);

  // GIF89a encoder outputs valid signature, multi-frame structure, and 0x3B trailer
  const f1 = new Uint8ClampedArray(4 * 4 * 4).fill(255);
  const f2 = new Uint8ClampedArray(4 * 4 * 4).fill(15);
  const gif = encodeAnimatedGif(
    [
      { data: f1, width: 4, height: 4 },
      { data: f2, width: 4, height: 4 },
    ],
    300,
  );
  assert.equal(String.fromCharCode(...gif.slice(0, 6)), 'GIF89a');
  assert.equal(gif[gif.length - 1], 0x3b);
});












