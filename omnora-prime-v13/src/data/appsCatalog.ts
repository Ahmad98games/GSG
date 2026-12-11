export type AppSlug = 'pokivines' | 'katfit' | 'vineout';

export const PUBLISHER_NAME = 'Omnora Labs';
export const SITE_ORIGIN = 'https://noxishub.app';
export const SUPPORT_CONTACT_EMAIL = '[support@omnora-labs-or-noxishub-contact]';
export const PRIVACY_CONTACT_EMAIL = '[PRIVACY_CONTACT_EMAIL_PLACEHOLDER]';
export const EFFECTIVE_DATE_PLACEHOLDER = '[EFFECTIVE_DATE_PLACEHOLDER]';

export interface AppFeature {
  title: string;
  description: string;
}

export interface AppHighlight {
  step: string;
  title: string;
  description: string;
}

export interface AppShowcaseFrame {
  label: string;
  caption: string;
  aspect: 'aspect-video' | 'aspect-[9/16]';
}

export interface PrivacyPolicySection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  note?: string;
}

export interface PrivacyPolicyConfig {
  effectiveDate: string;
  contactEmail: string;
  summary: string;
  sections: PrivacyPolicySection[];
}

export interface AppCatalogEntry {
  slug: AppSlug;
  name: string;
  tagline: string;
  shortDescription: string;
  category: string;
  applicationCategory: string;
  statusBadge: string;
  platformLabel: string;
  accentColor: string;
  accentBgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  pageBgClass: string;
  ctaBgClass: string;
  logoUrl?: string;
  landingPath: `/apps/${AppSlug}`;
  privacyPath: `/privacy/${AppSlug}`;
  storeUrl: string;
  heroSummary: string;
  highlightsHeading: string;
  highlights: AppHighlight[];
  features: AppFeature[];
  showcaseFrames: AppShowcaseFrame[];
  privacy: PrivacyPolicyConfig;
}

export const APPS_CATALOG: Record<AppSlug, AppCatalogEntry> = {
  pokivines: {
    slug: 'pokivines',
    name: 'PokiVines',
    tagline: 'Tactile vine-swinging & puzzle-platformer action for mobile.',
    shortDescription:
      'Swing across living canopies, chain momentum-based vine grabs, and clear handcrafted stages in a responsive arcade puzzle-platformer by Omnora Labs.',
    category: 'Arcade & Puzzle Game',
    applicationCategory: 'GameApplication',
    statusBadge: 'Android Release Prep',
    platformLabel: 'Android (Google Play)',
    accentColor: '#16a34a',
    accentBgClass: 'bg-emerald-50',
    accentTextClass: 'text-emerald-700',
    accentBorderClass: 'border-emerald-200',
    pageBgClass: 'bg-[#f4f9f5]',
    ctaBgClass: 'bg-emerald-700 hover:bg-emerald-800',
    logoUrl: '/images/apps/pokivines-logo.png',
    landingPath: '/apps/pokivines',
    privacyPath: '/privacy/pokivines',
    storeUrl: '[PLAY_STORE_URL_PLACEHOLDER]',
    heroSummary:
      'PokiVines pairs crisp one-thumb vine physics with compact, replayable stages. Time your release, catch the next canopy anchor, and thread through shifting hazards without losing flow.',
    highlightsHeading: 'How It Plays',
    highlights: [
      {
        step: '01',
        title: 'Catch & Swing Momentum',
        description:
          'Tap and hold to latch onto overhead vines, build arc speed, and release at the peak angle to clear wide canopy gaps.',
      },
      {
        step: '02',
        title: 'Read Moving Anchors',
        description:
          'Later stages introduce swaying branches, timed thorns, and bounce pads that reward clean rhythm over button mashing.',
      },
      {
        step: '03',
        title: 'Quick Restarts, Zero Bloat',
        description:
          'Designed for short mobile sessions with instant stage retries, local progress saving, and readable visual cues.',
      },
    ],
    features: [
      {
        title: 'Responsive Vine Physics',
        description:
          'Predictable pendulum arcs and release trajectories tuned for touchscreens.',
      },
      {
        title: 'Handcrafted Stage Progression',
        description:
          'Compact levels that steadily layer new canopy hazards and traversal mechanics.',
      },
      {
        title: 'Offline-Ready Gameplay',
        description:
          'Stage progress and personal best scores are stored locally on your device.',
      },
      {
        title: 'Lightweight Footprint',
        description:
          'Fast cold starts and smooth frame pacing across mid-range Android devices.',
      },
    ],
    showcaseFrames: [
      {
        label: 'Canopy Swing Loop',
        caption: 'Screenshot slot — Replace with 16:9 gameplay capture showing vine arc & target anchor.',
        aspect: 'aspect-video',
      },
      {
        label: 'Stage Selection & Hazards',
        caption: 'Screenshot slot — Replace with level progression & obstacle preview.',
        aspect: 'aspect-video',
      },
    ],
    privacy: {
      effectiveDate: EFFECTIVE_DATE_PLACEHOLDER,
      contactEmail: PRIVACY_CONTACT_EMAIL,
      summary:
        'This Privacy Policy describes how Omnora Labs handles information when you install or play PokiVines on mobile devices.',
      sections: [
        {
          id: 'overview',
          title: '1. Overview & Scope',
          paragraphs: [
            'This Privacy Policy applies solely to the PokiVines mobile application published by Omnora Labs. It does not govern other websites, enterprise software, or unrelated products.',
            'We aim to collect only the minimum information required to run the game reliably and remember your local stage progress.',
          ],
        },
        {
          id: 'information-collected',
          title: '2. Information We Collect & How It Is Used',
          paragraphs: [
            'PokiVines is built to operate primarily on-device. Depending on the build configuration enabled for release, the app may handle the following categories of data:',
          ],
          bullets: [
            'Local Gameplay & Preferences: Stage unlocks, high scores, audio toggles, and control preferences stored locally on your device.',
            'Support Communications: If you email Omnora Labs directly for support, we receive your email address and the message contents you choose to send.',
            'Diagnostics & Crash Logs (Optional): Basic device model, OS version, and crash stack traces if crash-reporting SDKs are enabled in the release build.',
          ],
          note: '[ADJUST_PER_ACTUAL_SDKS_AND_PERMISSIONS]: Before Google Play submission, remove or confirm any optional diagnostic, analytics, or advertising SDK bullets based on the exact dependencies bundled in your production APK/AAB.',
        },
        {
          id: 'third-party-services',
          title: '3. Third-Party Services & Advertising / Analytics',
          paragraphs: [
            'If PokiVines integrates third-party distribution, crash reporting, analytics, or advertising SDKs (such as Google Play Services or AdMob), those providers may process limited technical identifiers (such as device advertising ID or app-set ID) under their own privacy policies.',
            'Omnora Labs does not sell your personal information to data brokers.',
          ],
          note: '[ADJUST_PER_ACTUAL_SDKS_AND_PERMISSIONS]: List exact third-party SDK links (e.g. Google Play Services, AdMob, Firebase Crashlytics) here only if they are actually compiled into the release.',
        },
        {
          id: 'retention-security',
          title: '4. Data Retention & Security',
          paragraphs: [
            'Local game progress remains on your device until you clear app storage or uninstall PokiVines. Support emails are retained only as long as needed to resolve your inquiry or satisfy legal obligations.',
            'We apply reasonable technical and organizational safeguards to protect any information transmitted to us.',
          ],
        },
        {
          id: 'childrens-privacy',
          title: "5. Children's Privacy",
          paragraphs: [
            'PokiVines does not knowingly collect personal contact information from children under 13 (or the applicable age of digital consent in your region).',
            'If you believe a child has provided personal information to us via support channels, please contact Omnora Labs so we can promptly delete it.',
          ],
        },
        {
          id: 'your-choices',
          title: '6. Your Choices & Data Deletion / Contact',
          paragraphs: [
            'You can reset local game data at any time through your device app settings or by uninstalling PokiVines. You may also limit ad personalization in your Android system privacy settings.',
            `To request deletion of any support correspondence or ask privacy questions, contact ${PUBLISHER_NAME} at ${PRIVACY_CONTACT_EMAIL}.`,
          ],
        },
        {
          id: 'changes',
          title: '7. Changes to This Privacy Policy',
          paragraphs: [
            'We may update this Privacy Policy from time to time to reflect app updates or legal requirements. Any changes will be posted on this page with an updated Effective Date.',
          ],
        },
      ],
    },
  },

  katfit: {
    slug: 'katfit',
    name: 'KatFit',
    tagline: 'Structured daily movement, habit streaks, and clean workout pacing.',
    shortDescription:
      'Stay consistent with guided workout timers, lightweight routine tracking, and distraction-free daily fitness check-ins by Omnora Labs.',
    category: 'Health & Fitness',
    applicationCategory: 'HealthApplication',
    statusBadge: 'Android Release Prep',
    platformLabel: 'Android (Google Play)',
    accentColor: '#0284c7',
    accentBgClass: 'bg-sky-50',
    accentTextClass: 'text-sky-700',
    accentBorderClass: 'border-sky-200',
    pageBgClass: 'bg-[#f3f8fc]',
    ctaBgClass: 'bg-sky-700 hover:bg-sky-800',
    landingPath: '/apps/katfit',
    privacyPath: '/privacy/katfit',
    storeUrl: '[PLAY_STORE_URL_PLACEHOLDER]',
    heroSummary:
      'KatFit removes noisy social feeds and complex spreadsheets from everyday training. Pick a focused session, follow clear interval cues, and build sustainable consistency.',
    highlightsHeading: 'Core Experience',
    highlights: [
      {
        step: '01',
        title: 'Choose Your Daily Focus',
        description:
          'Select a quick mobility, bodyweight, or cardio interval routine matched to the time you have available.',
      },
      {
        step: '02',
        title: 'Guided Interval Pacing',
        description:
          'Large, legible timers and clear work/rest transitions keep your attention on form instead of your screen.',
      },
      {
        step: '03',
        title: 'Private Consistency Log',
        description:
          'Track completed sessions and weekly streaks locally without mandatory social profiles or public leaderboards.',
      },
    ],
    features: [
      {
        title: 'Distraction-Free Workout Timer',
        description:
          'High-contrast active/rest states designed for quick glances mid-set.',
      },
      {
        title: 'Flexible Routine Blocks',
        description:
          'Adjust work intervals, rest windows, and round counts to match your pace.',
      },
      {
        title: 'Local-First Progress History',
        description:
          'Your completed sessions and preferences stay on your device by default.',
      },
      {
        title: 'Clean, Accessible Typography',
        description:
          'Readable layouts built for comfort in bright gyms or early-morning sessions.',
      },
    ],
    showcaseFrames: [
      {
        label: 'Active Interval Timer',
        caption: 'Mobile screenshot slot — Replace with active workout countdown screen.',
        aspect: 'aspect-[9/16]',
      },
      {
        label: 'Weekly Streak Summary',
        caption: 'Mobile screenshot slot — Replace with routine completion & habit view.',
        aspect: 'aspect-[9/16]',
      },
      {
        label: 'Routine Customizer',
        caption: 'Mobile screenshot slot — Replace with interval & rest duration controls.',
        aspect: 'aspect-[9/16]',
      },
    ],
    privacy: {
      effectiveDate: EFFECTIVE_DATE_PLACEHOLDER,
      contactEmail: PRIVACY_CONTACT_EMAIL,
      summary:
        'This Privacy Policy explains how Omnora Labs handles information in the KatFit mobile application.',
      sections: [
        {
          id: 'overview',
          title: '1. Overview & Scope',
          paragraphs: [
            'This Privacy Policy governs your use of the KatFit mobile application developed and published by Omnora Labs.',
            'KatFit is designed as a focused personal fitness companion and does not require a public social profile to track your daily routines.',
          ],
        },
        {
          id: 'information-collected',
          title: '2. Information We Collect & How It Is Used',
          paragraphs: [
            'KatFit prioritizes local storage on your device. Depending on the features enabled in your installed version, data handling includes:',
          ],
          bullets: [
            'Workout Logs & App Preferences: Custom interval settings, completed session counts, and streak history saved locally on your device.',
            'Support Inquiries: Email address and message details you voluntarily send when contacting Omnora Labs for help.',
            'Diagnostics & Crash Data (Optional): Anonymized crash reports or OS/device metadata only if diagnostic SDKs are enabled.',
          ],
          note: '[ADJUST_PER_ACTUAL_SDKS_AND_PERMISSIONS]: Confirm whether KatFit requests any optional permissions (such as notifications for workout reminders) or bundles analytics/crash SDKs before publishing on Google Play.',
        },
        {
          id: 'third-party-services',
          title: '3. Third-Party Services & Advertising / Analytics',
          paragraphs: [
            'If third-party services (such as Google Play Services, crash reporting, or optional analytics/ad libraries) are included in a release build, those services process technical data in accordance with their respective privacy policies.',
            'KatFit does not sell personal workout logs or user information to third parties.',
          ],
          note: '[ADJUST_PER_ACTUAL_SDKS_AND_PERMISSIONS]: Update this section to name only the exact third-party SDKs active in your production build, or state clearly if zero third-party ad/analytics SDKs are included.',
        },
        {
          id: 'retention-security',
          title: '4. Data Retention & Security',
          paragraphs: [
            'Workout history stored locally on your device remains there until you clear the app data or uninstall KatFit. Support emails are kept only as long as necessary to assist you.',
            'We use reasonable administrative and technical measures to safeguard any information shared with us.',
          ],
        },
        {
          id: 'childrens-privacy',
          title: "5. Children's Privacy",
          paragraphs: [
            'KatFit is intended for a general audience and is not directed to children under 13 (or the minimum digital consent age in your jurisdiction). We do not knowingly collect personal data from children.',
          ],
        },
        {
          id: 'your-choices',
          title: '6. Your Choices & Data Deletion / Contact',
          paragraphs: [
            'You can delete all locally stored workout logs at any time from your Android app storage settings or by uninstalling KatFit. Optional notification permissions can be toggled in system settings.',
            `For privacy questions or deletion requests regarding support messages, contact ${PUBLISHER_NAME} at ${PRIVACY_CONTACT_EMAIL}.`,
          ],
        },
        {
          id: 'changes',
          title: '7. Changes to This Privacy Policy',
          paragraphs: [
            'We may revise this Privacy Policy periodically as KatFit evolves. Updates take effect when posted at this URL with a revised Effective Date.',
          ],
        },
      ],
    },
  },

  vineout: {
    slug: 'vineout',
    name: 'Vineout',
    tagline: 'Minimalist puzzle & path-clearing mobile experience.',
    shortDescription:
      'Untangle paths, clear gridlocks, and solve bite-sized spatial puzzles crafted by Omnora Labs.',
    category: 'Puzzle Game',
    applicationCategory: 'GameApplication',
    statusBadge: 'Published / Listed',
    platformLabel: 'Android (Google Play)',
    accentColor: '#d97706',
    accentBgClass: 'bg-amber-50',
    accentTextClass: 'text-amber-700',
    accentBorderClass: 'border-amber-200',
    pageBgClass: 'bg-[#faf8f4]',
    ctaBgClass: 'bg-amber-700 hover:bg-amber-800',
    landingPath: '/apps/vineout',
    privacyPath: '/privacy/vineout',
    storeUrl: '[PLAY_STORE_URL_PLACEHOLDER]',
    heroSummary:
      'Vineout is a compact, tactile puzzle game focused on clean spatial logic and quick, satisfying stage clears without visual clutter.',
    highlightsHeading: 'Key Highlights',
    highlights: [
      {
        step: '01',
        title: 'Clean Board Readability',
        description:
          'Every tile, direction, and blocker is immediately legible so you can focus on solving.',
      },
      {
        step: '02',
        title: 'Progressive Spatial Logic',
        description:
          'Starts intuitive and scales into clever multi-step sequence puzzles.',
      },
      {
        step: '03',
        title: 'Play Anywhere Offline',
        description:
          'Stage progress is saved locally on your device for uninterrupted play.',
      },
    ],
    features: [
      {
        title: 'Instant Pickup & Play',
        description: 'Zero onboarding friction — jump straight into puzzles.',
      },
      {
        title: 'Local Save State',
        description: 'Automatic on-device progress persistence.',
      },
    ],
    showcaseFrames: [
      {
        label: 'Puzzle Board Preview',
        caption: 'Screenshot slot — Replace with Vineout gameplay screenshot.',
        aspect: 'aspect-video',
      },
    ],
    privacy: {
      effectiveDate: EFFECTIVE_DATE_PLACEHOLDER,
      contactEmail: PRIVACY_CONTACT_EMAIL,
      summary:
        'This Privacy Policy describes how Omnora Labs handles information for the Vineout mobile application.',
      sections: [
        {
          id: 'overview',
          title: '1. Overview & Scope',
          paragraphs: [
            'This Privacy Policy applies exclusively to Vineout, published by Omnora Labs.',
          ],
        },
        {
          id: 'information-collected',
          title: '2. Information We Collect & How It Is Used',
          paragraphs: [
            'Vineout stores stage progress and sound/display preferences locally on your device. Support emails sent to Omnora Labs are used solely to respond to your request.',
          ],
          note: '[ADJUST_PER_ACTUAL_SDKS_AND_PERMISSIONS]: Update if crash reporting or ad/analytics SDKs are active in the Vineout build.',
        },
        {
          id: 'third-party-services',
          title: '3. Third-Party Services & Advertising / Analytics',
          paragraphs: [
            'Any third-party distribution or optional SDK services included in the app operate under their own privacy policies. Omnora Labs does not sell user data.',
          ],
        },
        {
          id: 'retention-security',
          title: '4. Data Retention & Security',
          paragraphs: [
            'Local progress stays on your device until cleared or uninstalled.',
          ],
        },
        {
          id: 'childrens-privacy',
          title: "5. Children's Privacy",
          paragraphs: [
            'We do not knowingly collect personal contact information from children under 13.',
          ],
        },
        {
          id: 'your-choices',
          title: '6. Your Choices & Data Deletion / Contact',
          paragraphs: [
            `Clear local data in device settings or contact ${PUBLISHER_NAME} at ${PRIVACY_CONTACT_EMAIL}.`,
          ],
        },
        {
          id: 'changes',
          title: '7. Changes to This Privacy Policy',
          paragraphs: [
            'Updates will be published on this page with an updated Effective Date.',
          ],
        },
      ],
    },
  },
};

export const APPS_LIST: AppCatalogEntry[] = [
  APPS_CATALOG.pokivines,
  APPS_CATALOG.katfit,
  APPS_CATALOG.vineout,
];

export function getAppEntry(slug: AppSlug): AppCatalogEntry {
  return APPS_CATALOG[slug];
}
