import {
  test,
  expect
} from "@playwright/test";

import Ajv from "ajv/dist/2020.js";

import formats from "ajv-formats";

// ========================================
// 1. Expected WebMCP tool names
// ========================================

const names = [
  "queryEvidenceTelemetry",

  "compareBanTimeline",

  "draftCommunityAppeal"
];

// ========================================
// 2. Sample appeal input
// ========================================

const input = {
  caseId: "CASE-001",

  title: "Review",

  reason: "Check my evidence."
};

// ========================================
// 3. Testing helpers
// ========================================

const writes = (page) =>
  page.evaluate(
    () => window.changes
  );

const button = (page, name) =>
  page.getByRole("button", {
    name,

    exact: true
  });

// ========================================
// 4. Monitor LocalStorage mutations
// ========================================

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    console.error(error.message);
  });

  await page.addInitScript(() => {
    window.changes = [];

    for (const method of [
      "setItem",
      "removeItem",
      "clear"
    ]) {
      const original =
        Storage.prototype[method];

      Storage.prototype[method] =
        function (...args) {
          if (this === localStorage) {
            window.changes.push(method);
          }

          return original.apply(
            this,

            args
          );
        };
    }
  });
});

// ========================================
// 5. Simulated browser WebMCP hosts
// ========================================

async function host(page, mode) {
  await page.addInitScript((mode) => {
    window.registry = {};

    window.calls = [];

    window.removed = [];

    const api = {
      registerTool(t, { signal }) {
        window.calls.push(t.name);

        window.registry[t.name] = t;

        if (mode !== "legacy") {
          signal.addEventListener(
            "abort",

            () => window.removed.push(t.name)
          );

          return Promise.resolve();
        }
      }
    };

    // Legacy unregisterTool behavior.

    if (mode === "legacy") {
      api.unregisterTool = (name) =>
        window.removed.push(name);
    }

    // Configure the selected browser API.

    for (const [owner, key, kind] of [
      [
        window,
        "toolManager",
        "manager"
      ],

      [
        document,
        "modelContext",
        "document"
      ],

      [
        navigator,
        "modelContext",
        "legacy"
      ]
    ]) {
      Object.defineProperty(
        owner,

        key,

        {
          configurable: true,

          value:
            mode === kind
              ? api
              : undefined
        }
      );
    }
  }, mode);
}

// ========================================
// 6. Registration and cleanup tests
// ========================================

for (const mode of [
  "manager",
  "document",
  "legacy"
]) {
  test(
    mode + " registers once and cleans up",

    async ({ page }) => {
      await host(page, mode);

      // Load isolated React test page.

      await page.route(
        "**/probe.html",

        (route) =>
          route.fulfill({
            contentType: "text/html",

            body:
              '<div id="root"></div>' +
              '<script type="module" ' +
              'src="/tests/lifecycle.jsx">' +
              "</script>"
          })
      );

      await page.goto("/probe.html");

      // Three unique tools should register.

      await expect(
        page.locator("footer")
      ).toContainText("3/3");

      expect(
        await page.evaluate(
          () => window.calls
        )
      ).toEqual(names);

      // Unmount React component.

      await page.evaluate(
        () => window.stopProbe()
      );

      // Verify all registrations removed.

      expect(
        await page.evaluate(
          () => window.removed
        )
      ).toEqual(names);
    }
  );
}

// ========================================
// 7. Browser fallback and manual workflow
// ========================================

test(
  "fallback, chat boundaries and approval",

  async ({ page }) => {
    // Simulate unsupported browser.

    await host(page, "none");

    await page.goto("/");

    await expect(
      page.locator("footer")
    ).toContainText(
      "Manual review"
    );

    // Test manual telemetry retrieval.

    await button(
      page,

      "Show telemetry"
    ).click();

    await expect(
      page.getByRole("log")
    ).toContainText(
      "59.8 FPS"
    );

    // Test unsupported compound command.

    await page
      .getByLabel("Message", {
        exact: true
      })
      .fill(
        "Draft appeal and save"
      );

    await button(
      page,

      "Send"
    ).click();

    await expect(
      page.getByRole("log")
    ).toContainText(
      "UNKNOWN_REQUEST"
    );

    await expect(
      page.locator("textarea")
    ).toHaveCount(0);

    // Select insufficient recording case.

    await page
      .locator("select")
      .selectOption("CASE-003");

    await button(
      page,

      "Draft appeal"
    ).click();

    await expect(
      page.locator("textarea")
    ).toHaveValue(
      /recording ended/
    );

    // Edit appeal content.

    await page
      .locator("textarea")
      .fill("Edited evidence");

    await button(
      page,

      "Review draft"
    ).click();

    // Verify consent preview.

    await expect(
      page.getByRole("dialog")
    ).toContainText(
      "Edited evidence"
    );

    // Cancel using Escape.

    await page.keyboard.press(
      "Escape"
    );

    await expect(
      page.getByRole("log")
    ).toContainText(
      "CANCELLED"
    );

    // Verify zero mutations.

    expect(
      await writes(page)
    ).toEqual([]);

    // Open confirmation again.

    await button(
      page,

      "Review draft"
    ).click();

    // Explicitly approve draft.

    await button(
      page,

      "Approve draft"
    ).click();

    await expect(
      page.getByRole("log")
    ).toContainText(
      "saved locally"
    );

    // Exactly one persistent write.

    expect(
      await writes(page)
    ).toEqual([
      "setItem"
    ]);

    // Verify persistence after reload.

    await page.reload();

    await page
      .locator("select")
      .selectOption("CASE-003");

    await page
      .locator("aside summary")
      .first()
      .click();

    await page
      .locator("details details summary")
      .click();

    await expect(
      page.locator("aside")
    ).toContainText(
      "Edited evidence"
    );
  }
);

// ========================================
// 8. Tool execution and consent integrity
// ========================================

test(
  "registered tools require approval and save only the preview",

  async ({ page }) => {
    await host(page, "document");

    await page.goto("/");

    await expect(
      page.locator("footer")
    ).toContainText("3/3");

    const errors = await page.evaluate(
      async (input) => {
        const r = window.registry;

        const a =
          r.draftCommunityAppeal;

        // Compatible test interaction client.

        const client = {
          requestUserInteraction:
            (f) => f()
        };

        const results = [
          // Read-only tools.

          await r.queryEvidenceTelemetry.execute({
            caseId: "CASE-001"
          }),

          await r.compareBanTimeline.execute({
            caseId: "CASE-001"
          }),

          // Missing interaction client.

          await a.execute(input),

          // Unauthorized confirmation field.

          await a.execute(
            {
              ...input,

              confirmed: true
            },

            client
          ),

          // Client attempts automatic approval.

          await a.execute(
            input,

            {
              requestUserInteraction:
                async () => true
            }
          )
        ];

        // Request genuine interactive review.

        window.pending = a.execute(
          input,

          client
        );

        // Change original input after preview.

        input.title =
          "Changed after preview";

        // Test concurrent consent request.

        results.push(
          await a.execute(
            input,

            client
          )
        );

        return results.map(
          (x) => x.ok
            ? "OK"
            : x.error.code
        );
      },

      input
    );

    expect(errors).toEqual([
      "OK",

      "OK",

      "CONSENT_UNAVAILABLE",

      "INVALID_INPUT",

      "CONSENT_FAILED",

      "CONSENT_BUSY"
    ]);

    // Programmatic click must not approve.

    await button(
      page,

      "Approve draft"
    ).evaluate(
      (b) => b.click()
    );

    await expect(
      page.getByRole("dialog")
    ).toBeVisible();

    // No writes before actual approval.

    expect(
      await writes(page)
    ).toEqual([]);

    // Perform browser user interaction.

    await button(
      page,

      "Approve draft"
    ).click();

    const result = await page.evaluate(
      () => window.pending
    );

    // Retrieve actual output schema.

    const schema = await page.evaluate(
      () =>
        window.registry
          .draftCommunityAppeal
          .outputSchema
    );

    const ajv = new Ajv({
      strict: false
    });

    formats(ajv);

    // Validate successful execution output.

    expect(
      ajv.validate(
        schema,

        result
      )
    ).toBe(true);

    // Verify original approved snapshot.

    expect(
      result.data
    ).toMatchObject({
      ...input,

      status: "draft"
    });

    // Exactly one successful write.

    expect(
      await writes(page)
    ).toEqual([
      "setItem"
    ]);

    // Verify actual stored data.

    expect(
      await page.evaluate(
        (id) =>
          JSON.parse(
            localStorage.getItem(
              "evidence-copilot:appeal:v1:" +
              id
            )
          ),

        result.data.draftId
      )
    ).toEqual(result.data);
  }
);

// ========================================
// 9. Abort and timeout testing
// ========================================

test(
  "abort and timeout never write",

  async ({ page }) => {
    await host(page, "document");

    await page.goto("/");

    await expect(
      page.locator("footer")
    ).toContainText("3/3");

    // Install controlled browser clock.

    await page.clock.install();

    for (const expected of [
      "ABORTED",

      "TIMEOUT"
    ]) {
      await page.evaluate(
        (input) => {
          window.ac =
            new AbortController();

          window.pending =
            window.registry
              .draftCommunityAppeal
              .execute(
                input,

                {
                  signal:
                    window.ac.signal,

                  requestUserInteraction:
                    (f) => f()
                }
              );
        },

        input
      );

      await expect(
        page.getByRole("dialog")
      ).toBeVisible();

      if (expected === "ABORTED") {
        await page.evaluate(
          () => window.ac.abort()
        );
      } else {
        // Advance beyond the 120-second limit.

        await page.clock.fastForward(
          121000
        );
      }

      const result = await page.evaluate(
        () => window.pending
      );

      expect(
        result.error.code
      ).toBe(expected);

      // Verify dialog cleanup.

      await expect(
        page.getByRole("dialog")
      ).toHaveCount(0);
    }

    // Neither request may write data.

    expect(
      await writes(page)
    ).toEqual([]);
  }
);

// ========================================
// 10. Native WebMCP execution
// ========================================

test(
  "native document.modelContext discovery and execution",

  async ({ page }) => {
    // Do not install any simulated API.

    await page.goto("/");

    // Skip when this particular native
    // browser API is unavailable.

    test.skip(
      !await page.evaluate(
        () =>
          !!document.modelContext?.getTools &&

          !!document.modelContext?.executeTool &&

          !window.toolManager?.registerTool
      ),

      "Requires the native document.modelContext consumer API"
    );

    await expect(
      page.locator("footer")
    ).toContainText("3/3");

    const results = await page.evaluate(
      async ({ names, input }) => {
        const api =
          document.modelContext;

        // Discover actual browser tools.

        const list =
          await api.getTools();

        return Promise.all(
          names.map(
            async (name, i) => {
              const tool = list.find(
                (t) => t.name === name
              );

              if (!tool) {
                throw Error(name);
              }

              // Execute through native WebMCP.

              const value =
                await api.executeTool(
                  tool,

                  i === 2
                    ? input
                    : {
                        caseId:
                          input.caseId
                      }
                );

              return typeof value === "string"
                ? JSON.parse(value)
                : value;
            }
          )
        );
      },

      {
        names,

        input
      }
    );

    // Verify native telemetry execution.

    expect(
      results[0].data.averageFps
    ).toBe(59.8);

    // Verify native timeline execution.

    expect(
      results[1].data.frameDifference
    ).toBe(3);

    // The tested Chromium consumer API
    // does not provide requestUserInteraction.

    expect(
      results[2].error.code
    ).toBe(
      "CONSENT_UNAVAILABLE"
    );

    // Verify zero native silent writes.

    expect(
      await writes(page)
    ).toEqual([]);
  }
);
