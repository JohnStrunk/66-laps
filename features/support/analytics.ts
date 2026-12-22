import type { Page } from 'playwright';
import type { PostHog } from 'posthog-js';
import type { SettingsValue } from '../../src/components/Settings/Settings';
import {
  ph_event_bell_lap_lane_override,
  ph_event_bell_lap_lane_toggle_empty,
  ph_event_bell_lap_lane_touch,
  ph_event_bell_lap_race_start,
  ph_event_download_sheet,
  ph_event_link_out,
  ph_event_set_theme,
  ph_event_swimulation,
} from '../../src/modules/phEvents';

export interface CapturedEvent {
  name: string;
  properties?: Record<string, unknown>;
}

export interface MockPostHogClient {
  __loaded: boolean;
  capturedEvents: CapturedEvent[];
  capture: (eventName: string, properties?: Record<string, unknown>) => undefined;
}

export function createMockPostHogClient(initialized: boolean): MockPostHogClient {
  const capturedEvents: CapturedEvent[] = [];
  return {
    __loaded: initialized,
    capturedEvents,
    capture: (eventName: string, properties?: Record<string, unknown>) => {
      capturedEvents.push({ name: eventName, properties });
      return undefined;
    },
  };
}

const SAMPLE_SETTINGS: SettingsValue = {
  poolLength: 'SC' as SettingsValue['poolLength'],
  lanes: 8,
  laps: 20,
  difficulty: 1,
  spread: 0.1,
  numberingDirection: 'AWAY' as SettingsValue['numberingDirection'],
  startingEnd: 'LEFT' as SettingsValue['startingEnd'],
  simulationMode: '2D' as SettingsValue['simulationMode'],
};

export function triggerAnalyticsEvent(client: MockPostHogClient, helperName: string): void {
  const postHog = client as unknown as PostHog;

  switch (helperName) {
    case 'download_sheet':
      ph_event_download_sheet(postHog, '500 SC', 'SC', false);
      break;
    case 'link_out':
      ph_event_link_out(postHog, 'GitHub - 66-laps', 'https://github.com/JohnStrunk/66-laps');
      break;
    case 'swimulation_end':
      ph_event_swimulation(postHog, SAMPLE_SETTINGS, true, 300);
      break;
    case 'set_theme':
      ph_event_set_theme(postHog, 'dark');
      break;
    case 'bell_lap_race_start':
      ph_event_bell_lap_race_start(postHog, '500 SC', 6, '1', '1');
      break;
    case 'bell_lap_lane_touch':
      ph_event_bell_lap_lane_touch(postHog, 1, 2, '500 SC');
      break;
    case 'bell_lap_lane_override':
      ph_event_bell_lap_lane_override(postHog, 1, 2, 4);
      break;
    case 'bell_lap_lane_toggle_empty':
      ph_event_bell_lap_lane_toggle_empty(postHog, 1, true);
      break;
    default:
      throw new Error(`Unknown analytics helper event: ${helperName}`);
  }
}

export async function enablePostHogConsoleMonitoring(page: Page, consoleErrors: string[]): Promise<void> {
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  // Enable PostHog debug logging so uninitialized capture warnings are also emitted on posthog-js < 1.460.0
  await page.addInitScript(() => {
    (window as unknown as { POSTHOG_DEBUG?: boolean }).POSTHOG_DEBUG = true;
  });
}

export function getPostHogConsoleErrors(consoleErrors: string[]): string[] {
  return consoleErrors.filter((entry) => entry.includes('PostHog') || entry.includes('posthog'));
}
