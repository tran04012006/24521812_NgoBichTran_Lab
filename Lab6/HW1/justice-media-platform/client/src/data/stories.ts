import type { Story } from "../types/story";

export const stories: readonly Story[] = [
  {
    _id: "story-001",

    title: "Incident Overview",

    category: "Overview",

    description:
      "This demonstration introduces a community incident timeline. Review the available information and distinguish confirmed details from information that still requires verification.",

    background:
      "linear-gradient(145deg, #1e3a8a, #1d4ed8)",
  },

  {
    _id: "story-002",

    title: "Event Timeline",

    category: "Timeline",

    description:
      "Organize incident reports in chronological order. Include the original publication time and identify any gaps in the available information.",

    background:
      "linear-gradient(145deg, #4c1d95, #6d28d9)",
  },

  {
    _id: "story-003",

    title: "Community Reports",

    category: "Community",

    description:
      "Community members can contribute relevant observations. Personal accounts should be clearly identified and reviewed before being treated as confirmed information.",

    background:
      "linear-gradient(145deg, #075985, #0369a1)",
  },

  {
    _id: "story-004",

    title: "Media Evidence",

    category: "Evidence",

    description:
      "Review the source, context and publication date of uploaded images and videos. Avoid sharing edited or misleading media without appropriate context.",

    background:
      "linear-gradient(145deg, #064e3b, #047857)",
  },

  {
    _id: "story-005",

    title: "Source Verification",

    category: "Verification",

    description:
      "Compare information with its original source. Check whether independent sources support the same details before sharing a conclusion.",

    background:
      "linear-gradient(145deg, #7c2d12, #c2410c)",
  },

  {
    _id: "story-006",

    title: "Community Support",

    category: "Support",

    description:
      "Keep discussions respectful. Protect personal information and avoid sharing private details about individuals involved in an incident.",

    background:
      "linear-gradient(145deg, #831843, #be185d)",
  },

  {
    _id: "story-007",

    title: "Latest Updates",

    category: "Updates",

    description:
      "Review newly available information and corrections. Updates should clearly distinguish new findings from earlier reports.",

    background:
      "linear-gradient(145deg, #312e81, #4338ca)",
  },
];
