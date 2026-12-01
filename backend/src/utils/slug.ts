const ADJECTIVES = ["sunny", "swift", "calm", "bold", "quiet", "bright", "gentle", "brisk"];
const NOUNS = ["river", "forest", "harbor", "meadow", "canyon", "summit", "lagoon", "orchid"];

function randomFrom(list: string[]): string {
  return list[Math.floor(Math.random() * list.length)];
}

export function generateSlug(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${randomFrom(ADJECTIVES)}-${randomFrom(NOUNS)}-${suffix}`;
}
