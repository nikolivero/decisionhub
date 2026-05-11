export interface CollaborationPresence {
  userId: string;
  status: "editing" | "reviewing" | "away";
  section: string;
}

export const collaborationSeed: CollaborationPresence[] = [
  {
    userId: "user-2",
    status: "reviewing",
    section: "Evaluaciones"
  },
  {
    userId: "user-3",
    status: "editing",
    section: "Sensibilidad"
  }
];
