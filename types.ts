export type Decision = 'approved' | 'denied' | 'more_info' | 'covered' | 'not_covered' | 'partially_covered';

export interface ClauseDetail {
  clauseName: string;
  clauseId?: string;
  details: string;
  pageNumber?: string | number;
}

export interface DecisionResponse {
  decision: Decision;
  policyName?: string;
  insurerName?: string;
  justification: string;
  clauses: ClauseDetail[];
  claimAmount?: string;
  coveredAmount?: string;
  calculationExplanation?: string;
  suggestions?: (string | { point: string; description: string })[];
}

export interface Attachment {
    name: string;
    type: string;
    content?: string; // Content is now optional on the frontend
}

export interface PolicyRecommendation {
  planName: string;
  planType: 'Basic' | 'Standard' | 'Premium';
  description: string;
  monthlyPremium: string;
  keyFeatures: (string | { name: string; details: string })[];
}

export interface Capability {
  title: string;
  description: string;
  icon: string; // A string identifier for the icon
}

export interface CapabilitiesResponse {
  capabilities: Capability[];
}

export interface DetailItem {
    name: string;
    details: string;
    limit?: string;
}

export interface DeepExtractionResponse {
    policyDetails: {
        insurerName?: string;
        planName?: string;
        policyNumber?: string;
        coverageTiers?: string[];
        eligibility?: string;
        renewability?: string;
        domesticBenefits?: (DetailItem | string)[];
        outpatientBenefits?: (DetailItem | string)[];
        optionalRiders?: (DetailItem | string)[];
        exclusions?: (DetailItem | string)[];
        waitingPeriods?: (DetailItem | string)[];
        claimProcess?: string;
        premiumCalculation?: string;
    }
}

export type ChatContent = string | DecisionResponse | DecisionResponse[] | PolicyRecommendation[] | CapabilitiesResponse | DeepExtractionResponse;

export interface ChatMessage {
  role: 'user' | 'model';
  content: ChatContent;
  attachments: Attachment[];
  isError?: boolean;
  isWelcome?: boolean;
  groundingMetadata?: any;
}

export interface ChatHistoryItem {
  id: number;
  title: string;
  date: string;
}

// Defines the structured response from the backend
export interface AIResponse {
    type: 'DecisionResponse' | 'CapabilitiesResponse' | 'PolicyRecommendation' | 'DeepExtractionResponse' | 'string';
    data: ChatContent;
    groundingMetadata?: any;
}
