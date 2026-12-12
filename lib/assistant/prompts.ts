const suggestions: readonly { path: RegExp; question: string }[] = [
  { path: /^\/developer\/fixmycity\/?$/, question: "What technologies power FixMyCity?" },
  { path: /^\/developer(?:\/|$)/, question: "What has Samuel built with Flutter?" },
  { path: /^\/marketing(?:\/|$)/, question: "What campaigns has Samuel contributed to?" },
  { path: /^\/recruiter(?:\/|$)/, question: "Explore Samuel's Power Platform experience." },
  { path: /^\/about(?:\/|$)/, question: "What does the Dual Edge philosophy mean?" },
  { path: /^\/assistant\/?$/, question: "What is Samuel's professional background?" },
  { path: /^\/$/, question: "How do engineering and strategy connect in Samuel's work?" },
];

export function getAssistantSuggestedQuestion(pathname: string): string | undefined {
  return suggestions.find((item) => item.path.test(pathname))?.question;
}
