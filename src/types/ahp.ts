export interface PairwiseSession {
  id: string;
  label: string;
  itemIds: string[];
  matrix: number[][];
}

export interface ConsistencyResult {
  lambdaMax: number;
  consistencyIndex: number;
  consistencyRatio: number;
}
