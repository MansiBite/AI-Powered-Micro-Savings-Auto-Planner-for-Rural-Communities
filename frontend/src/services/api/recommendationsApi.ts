import apiClient from './apiClient';

export interface RiskAssessment {
  riskScore: number;
  riskProfile: 'conservative' | 'moderate' | 'aggressive';
  riskFactors: Array<{
    factor: string;
    score: number;
    description: string;
  }>;
  recommendations: string[];
}

export interface InvestmentRecommendation {
  id: string;
  type: 'mutual_fund' | 'stocks' | 'bonds' | 'etf' | 'gold' | 'fixed_deposit';
  name: string;
  symbol?: string;
  allocation: number;
  expectedReturn: number;
  riskLevel: 'low' | 'medium' | 'high';
  description: string;
  expenseRatio?: number;
  minInvestment?: number;
  rating?: number;
  historicalReturns?: {
    oneYear?: number;
    threeYear?: number;
    fiveYear?: number;
  };
}

export interface InvestmentGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  monthlyContribution: number;
  riskLevel: 'low' | 'medium' | 'high';
  recommendedAllocation: Array<{
    type: string;
    allocation: number;
  }>;
  progress: number;
  status: 'on_track' | 'at_risk' | 'behind' | 'completed';
}

export interface InvestmentSimulation {
  initialAmount: number;
  monthlyContribution: number;
  years: number;
  expectedReturn: number;
  totalContribution: number;
  totalInterest: number;
  finalAmount: number;
  yearlyProjections: Array<{
    year: number;
    startBalance: number;
    contributions: number;
    interest: number;
    endBalance: number;
  }>;
}

export const recommendationsApi = {
  // Get risk profile analysis
  async getRiskProfile(): Promise<RiskAssessment> {
    const response = await apiClient.get<RiskAssessment>('/recommendations/analyze-risk');
    return response.data;
  },

  // Get investment recommendations
  async getInvestmentRecommendations(params?: {
    riskProfile?: string;
    investmentHorizon?: number;
    amount?: number;
  }): Promise<InvestmentRecommendation[]> {
    const response = await apiClient.get<{ items: InvestmentRecommendation[] }>(
      '/recommendations/portfolio',
      { params }
    );
    return response.data.items;
  },

  // Get investment goals
  async getInvestmentGoals(): Promise<InvestmentGoal[]> {
    const response = await apiClient.get<{ items: InvestmentGoal[] }>(
      '/recommendations/goals'
    );
    return response.data.items;
  },

  // Create a new investment goal
  async createInvestmentGoal(data: {
    name: string;
    targetAmount: number;
    targetDate: string;
    monthlyContribution: number;
    riskLevel: 'low' | 'medium' | 'high';
  }): Promise<InvestmentGoal> {
    const response = await apiClient.post<InvestmentGoal>(
      '/recommendations/goals',
      data
    );
    return response.data;
  },

  // Simulate an investment
  async simulateInvestment(params: {
    initialAmount: number;
    monthlyContribution: number;
    years: number;
    expectedReturn: number;
  }): Promise<InvestmentSimulation> {
    const response = await apiClient.post<InvestmentSimulation>(
      '/recommendations/simulate',
      params
    );
    return response.data;
  },

  // Get user clusters (admin only)
  async getUserClusters(nClusters: number = 3): Promise<any> {
    const response = await apiClient.get('/recommendations/clusters', {
      params: { n_clusters: nClusters },
    });
    return response.data;
  },
};
