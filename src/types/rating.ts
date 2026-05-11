export type RatingScaleType = "custom" | "binary" | "ternary_status";

export interface RatingOption {
  id: string;
  label: string;
  value: number;
  description?: string;
}

export interface RatingScale {
  criterionId: string;
  name: string;
  scaleType: RatingScaleType;
  options: RatingOption[];
}
