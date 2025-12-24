
export interface WeChatAccount {
  id: string;
  name: string;
}

export interface Article {
  accountName: string;
  title: string;
  publishTime: string;
  url: string;
}

export enum AggregationStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

// Added missing interface used by CodeDisplay.tsx to resolve the reported import error
export interface GenerationResult {
  pythonCode: string;
  requirements: string;
  readme: string;
}
