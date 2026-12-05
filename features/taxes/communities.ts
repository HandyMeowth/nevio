/** The fifteen common-regime autonomous communities, by the code the user picks. */
export const communities = [
  { id: "AN", name: "Andalucía" },
  { id: "AR", name: "Aragón" },
  { id: "AS", name: "Asturias" },
  { id: "IB", name: "Illes Balears" },
  { id: "CN", name: "Canarias" },
  { id: "CB", name: "Cantabria" },
  { id: "CM", name: "Castilla-La Mancha" },
  { id: "CL", name: "Castilla y León" },
  { id: "CT", name: "Cataluña" },
  { id: "EX", name: "Extremadura" },
  { id: "GA", name: "Galicia" },
  { id: "MD", name: "Madrid" },
  { id: "MC", name: "Murcia" },
  { id: "RI", name: "La Rioja" },
  { id: "VC", name: "Comunitat Valenciana" },
] as const;

export type CommunityId = (typeof communities)[number]["id"];

export function isCommunityId(value: string): value is CommunityId {
  return communities.some((community) => community.id === value);
}

export function communityName(id: CommunityId): string {
  return communities.find((community) => community.id === id)?.name ?? id;
}

/**
 * The Basque Country and Navarre raise their own income tax under the foral regime, with their
 * own scales, deductions and forms. NEVIO does not cover them and says so rather than guessing.
 */
export const foralTerritories = ["PV", "NC"] as const;

export function isForalTerritory(value: string): boolean {
  return foralTerritories.some((territory) => territory === value);
}
