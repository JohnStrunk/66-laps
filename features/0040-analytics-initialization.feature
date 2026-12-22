Feature: PostHog Analytics Initialization Safety

  As a developer and user of 66-laps
  I want analytics tracking to only capture events when PostHog is initialized
  So that unconfigured or uninitialized environments do not emit console errors or break UI flows

  Rule: While the PostHog client is not initialized, when an analytics event helper is invoked, the analytics module shall skip capturing the event.

    Scenario Outline: Analytics helpers ignore events for an uninitialized PostHog client
      Given a PostHog client in the "uninitialized" state
      When the "<helper>" analytics event is triggered
      Then the PostHog client should record 0 captured events

      Examples:
        | helper                     |
        | download_sheet             |
        | link_out                   |
        | swimulation_end            |
        | set_theme                  |
        | bell_lap_race_start        |
        | bell_lap_lane_touch        |
        | bell_lap_lane_override     |
        | bell_lap_lane_toggle_empty |

  Rule: While the PostHog client is initialized, when an analytics event helper is invoked, the analytics module shall capture the event on the PostHog client.

    Scenario Outline: Analytics helpers forward events for an initialized PostHog client
      Given a PostHog client in the "initialized" state
      When the "<helper>" analytics event is triggered
      Then the PostHog client should record 1 captured events
      And the captured event name should be "<helper>"

      Examples:
        | helper                     |
        | download_sheet             |
        | link_out                   |
        | swimulation_end            |
        | set_theme                  |
        | bell_lap_race_start        |
        | bell_lap_lane_touch        |
        | bell_lap_lane_override     |
        | bell_lap_lane_toggle_empty |

  Rule: While PostHog analytics is not configured, when a user loads and interacts with the Bell Lap application, the application shall operate with zero PostHog console errors.

    @browser
    Scenario: Loading and interacting with Bell Lap without a PostHog key produces no PostHog console errors
      Given PostHog console error monitoring is enabled
      And the app is loaded
      When I tap the theme toggle button
      Then no PostHog console errors should be logged
      And no Next.js error overlay should be visible
