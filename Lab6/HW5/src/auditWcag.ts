import { chromium } from "playwright";

export interface AccessibilityViolation {
  rule: string;
  severity: "high" | "medium";
  description: string;
  element: string;
}

export interface AccessibilityAuditResult {
  url: string;
  title: string;
  violationCount: number;
  violations: AccessibilityViolation[];
  snapshot: string;
}

export function parseA11ySnapshot(
  snapshot: string
): AccessibilityViolation[] {
  const violations: AccessibilityViolation[] = [];
  const lines = snapshot.split(/\r?\n/);

  const interactiveRoles = [
    "button",
    "link",
    "img",
    "textbox",
    "checkbox",
    "radio",
    "combobox",
    "slider",
    "spinbutton",
    "menuitem",
    "tab"
  ];

  let previousHeadingLevel = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed.startsWith("-")) {
      continue;
    }

    // Detect elements without accessible names.
    const roleMatch = trimmed.match(
      /^-\s+([a-zA-Z]+)(?:\s+"([^"]*)")?(?:\s+\[[^\]]*\])?:?\s*$/
    );

    if (roleMatch) {
      const role = roleMatch[1];
      const accessibleName = roleMatch[2];

      if (
        interactiveRoles.includes(role) &&
        (accessibleName === undefined ||
          accessibleName.trim() === "")
      ) {
        violations.push({
          rule: `missing-accessible-name-${role}`,
          severity: "high",
          description:
            `${role} does not have an accessible name.`,
          element: trimmed
        });
      }
    }

    // Detect heading level jumps.
    const headingMatch = trimmed.match(
      /^-\s+heading(?:\s+"[^"]*")?\s+\[level=(\d+)\]/
    );

    if (headingMatch) {
      const currentLevel = Number(headingMatch[1]);

      if (
        previousHeadingLevel > 0 &&
        currentLevel > previousHeadingLevel + 1
      ) {
        violations.push({
          rule: "heading-level-skip",
          severity: "medium",
          description:
            `Heading level jumps from H${previousHeadingLevel} to H${currentLevel}.`,
          element: trimmed
        });
      }

      previousHeadingLevel = currentLevel;
    }
  }

  return violations;
}

export async function auditWcagRoute(
  url: string
): Promise<AccessibilityAuditResult> {
  const parsedUrl = new URL(url);

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported.");
  }

  const browser = await chromium.launch({
    headless: true
  });

  try {
    const page = await browser.newPage();

    page.setDefaultTimeout(10000);

    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30000
    });

    await page.locator("body").waitFor({
      state: "visible"
    });

    // Capture Playwright accessibility tree.
    const snapshot = await page.locator("body").ariaSnapshot();

    // Analyze the accessibility snapshot.
    const violations = parseA11ySnapshot(snapshot);

    // Supplement the snapshot with a DOM check for missing alt attributes.
    const missingAltImages = await page.locator(
      "img:not([alt])"
    ).count();

    if (missingAltImages > 0) {
      violations.push({
        rule: "image-missing-alt",
        severity: "high",
        description:
          `${missingAltImages} image(s) do not have an alt attribute.`,
        element: "img:not([alt])"
      });
    }

    const title = await page.title();

    return {
      url: page.url(),
      title,
      violationCount: violations.length,
      violations,
      snapshot
    };
  } finally {
    await browser.close();
  }
}
