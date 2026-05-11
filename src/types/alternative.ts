export interface Alternative {
  id: string;
  name: string;
  description: string;
  owner: string;
  cost: number;
  risk: "low" | "medium" | "high";
  tags: string[];
}
