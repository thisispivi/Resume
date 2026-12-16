import type { Page } from "@playwright/test";

/**
 * Waits for entrance and theme animations, so colors and positions are final.
 * Transitions inside closed disclosures never advance, so they are not waited for.
 */
export async function settle(page: Page) {
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((animation) => {
          const target = (animation.effect as KeyframeEffect | null)?.target;
          return (
            animation.effect?.getTiming().iterations !== Infinity &&
            (target?.checkVisibility({ contentVisibilityAuto: true }) ?? false)
          );
        })
        .map((animation) => animation.finished),
    ),
  );
}
