/** Une personne mentionnée dans une affectation (chef ou coéquipier). */
export interface Mate {
  name: string;
  fn: string;
}

/** Une affectation d'un employé pour la journée. */
export interface Assignment {
  label: string;
  zone: string;
  cm: string;
  fn: string;
  veh: string;
  role?: 'chef' | 'coequipier';
  chef?: Mate | null;
  mates?: Mate[];
  note?: string;
}

/** Un employé et toutes ses affectations pour une journée. */
export interface Person {
  name: string;
  mat: string;
  a: Assignment[];
}

/** Employé mémorisé sur cet appareil. */
export interface RememberedUser {
  name: string;
  mat: string;
}

/** Identifiant stable d'un employé : son matricule, sinon son nom. */
export function personId(p: { name: string; mat: string }): string {
  return p.mat || p.name;
}
