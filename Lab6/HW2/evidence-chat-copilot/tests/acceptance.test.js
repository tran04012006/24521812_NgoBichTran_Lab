import {
  expect,
  test
} from "vitest";

import Ajv from "ajv/dist/2020.js";

import formats from "ajv-formats";

import {
  tools
} from "../src/webmcp";

import {
  evidenceCases
} from "../src/data/evidence";

import {
  analyzeTimeline
} from "../src/services/evidence";

import {
  appealInput,
  caseInput
} from "../src/validation/schemas";

import directory
  from "../public/webmcp-tools.json";

// ========================================
// 1. JSON Schema validator
// ========================================

const ajv = new Ajv({
  strict: false
});

formats(ajv);

// ========================================
// 2. Retrieve registered WebMCP tools
// ========================================

const [
  metrics,
  timeline,
  draft
] = tools;

const example =
  directory.tools[2].exampleInput;

// ========================================
// 3. Discovery and registry consistency
// ========================================

test(
  "discovery matches the registry",

  () => {
    expect(
      tools.map((t) => t.name)
    ).toEqual(
      directory.tools.map((t) => t.name)
    );

    expect(
      tools.map(
        (t) => t.annotations.readOnlyHint
      )
    ).toEqual([
      true,
      true,
      false
    ]);
  }
);

// ========================================
// 4. Test each WebMCP tool
// ========================================

for (const [i, tool] of tools.entries()) {
  const doc = directory.tools[i];

  const input = ajv.compile(
    tool.inputSchema
  );

  const output = ajv.compile(
    tool.outputSchema
  );

  const schema = tool === draft
    ? appealInput
    : caseInput;

  // ======================================
  // 4.1. Tool contract verification
  // ======================================

  test(
    tool.name + " contract",

    async () => {
      expect(
        tool.annotations
      ).toEqual(
        doc.annotations
      );

      expect(
        tool.inputSchema.required
      ).toEqual(
        doc.required
      );

      // Verify documented example input.

      expect(
        input(doc.exampleInput)
      ).toBe(true);

      // Execute the real tool.

      const result = await tool.execute(
        doc.exampleInput
      );

      // Verify JSON output schema.

      expect(
        output(result)
      ).toBe(true);

      if (tool === draft) {
        // No consent client is provided.
        // Draft creation must fail closed.

        expect(
          result.error.code
        ).toBe(
          "CONSENT_UNAVAILABLE"
        );
      } else {
        expect(
          result.ok
        ).toBe(true);

        expect(
          Object.keys(result.data).sort()
        ).toEqual(
          [...doc.dataFields].sort()
        );
      }

      // Reject unexpected output fields.

      expect(
        output({
          ...result,

          unexpected: true
        })
      ).toBe(false);
    }
  );

  // ======================================
  // 4.2. Invalid input testing
  // ======================================

  test(
    tool.name + " rejects invalid inputs",

    async () => {
      const invalidInputs = [
        null,

        [],

        {},

        {
          caseId: "ABC"
        },

        {
          ...doc.exampleInput,

          confirmed: true
        },

        {
          ...doc.exampleInput,

          caseId: 1
        }
      ];

      for (const raw of invalidInputs) {
        // JSON Schema must reject input.

        expect(
          input(raw)
        ).toBe(false);

        // Zod must reject the same input.

        expect(
          schema.safeParse(raw).success
        ).toBe(false);

        // Actual tool must reject execution.

        const result =
          await tool.execute(raw);

        expect(
          result.error.code
        ).toBe(
          "INVALID_INPUT"
        );

        // Failure must follow output schema.

        expect(
          output(result)
        ).toBe(true);
      }
    }
  );

  // ======================================
  // 4.3. Unknown evidence case
  // ======================================

  test(
    tool.name + " rejects missing cases",

    async () => {
      const result = await tool.execute({
        ...doc.exampleInput,

        caseId: "CASE-999"
      });

      expect(
        result.error.code
      ).toBe(
        "NOT_FOUND"
      );

      expect(
        output(result)
      ).toBe(true);
    }
  );
}

// ========================================
// 5. Appeal schema boundary testing
// ========================================

test(
  "appeal boundaries agree with JSON Schema",

  () => {
    const check = ajv.compile(
      draft.inputSchema
    );

    const cases = [
      [
        {
          title: "Xem lại",

          reason: "Line one\nLine two"
        },

        true
      ],

      [
        {
          title: "x".repeat(120),

          reason: "x".repeat(2000)
        },

        true
      ],

      [
        {
          title: "x".repeat(121)
        },

        false
      ],

      [
        {
          reason: "x".repeat(2001)
        },

        false
      ],

      [
        {
          title: "  "
        },

        false
      ],

      [
        {
          reason: "<b>Review</b>"
        },

        false
      ],

      [
        {
          title: "\u202Ehidden"
        },

        false
      ],

      [
        {
          status: "approved"
        },

        false
      ]
    ];

    for (const [change, valid] of cases) {
      const raw = {
        ...example,

        ...change
      };

      // Verify JSON Schema result.

      expect(
        check(raw)
      ).toBe(valid);

      // Verify Zod result.

      expect(
        appealInput.safeParse(raw).success
      ).toBe(valid);
    }
  }
);

// ========================================
// 6. Evidence correctness and immutability
// ========================================

test(
  "read-only tools preserve evidence and return expected values",

  async () => {
    // Preserve original evidence.

    const before = structuredClone(
      evidenceCases
    );

    for (
      const [
        i,
        {
          caseId,
          telemetry
        }
      ] of before.entries()
    ) {
      // Execute telemetry tool.

      const telemetryResult =
        await metrics.execute({
          caseId
        });

      expect(
        telemetryResult.data
      ).toEqual({
        caseId,

        ...telemetry
      });

      // Execute timeline tool.

      const result =
        await timeline.execute({
          caseId
        });

      expect(
        ajv.validate(
          timeline.outputSchema,

          result
        )
      ).toBe(true);

      // Validate expected timeline results.

      if (i === 2) {
        expect(
          result.error.code
        ).toBe(
          "AFTER_END"
        );
      } else {
        expect(
          result.data
        ).toMatchObject({
          caseId,

          differenceMs: [50, 0][i],

          frameDifference: [3, 0][i],

          recordingFps: 60
        });
      }
    }

    // Verify original evidence was unchanged.

    expect(
      evidenceCases
    ).toEqual(before);
  }
);

// ========================================
// 7. Timeline boundary testing
// ========================================

test.each([
  [-1, "BEFORE_START"],

  [0, 603],

  [10075, -1.5],

  [29999, -1196.94],

  [30000, "AFTER_END"]
])(
  "ban at %i ms",

  (ms, expected) => {
    // Clone the case to avoid modifying
    // the original evidence dataset.

    const c = structuredClone(
      evidenceCases[0]
    );

    // Set a controlled ban timestamp.

    c.banLog.timestampUtc =
      new Date(
        Date.parse(c.handcam.startUtc) + ms
      ).toISOString();

    // Execute the real analysis service.

    const result = analyzeTimeline(c);

    expect(
      result.ok
        ? result.data.frameDifference
        : result.error.code
    ).toBe(expected);
  }
);
