import apiClient from './apiClient';

export interface Goal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  monthlyContribution: number;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'active' | 'completed' | 'abandoned';
  progress: number;
  expectedReturns: number;
  expectedAmount: number;
  createdAt: string;
  updatedAt: string;
  investments: Array<{
    id: string;
    name: string;
    amount: number;
    type: string;
    allocation: number;
  }>;
  timeline: Array<{
    date: string;
    amount: number;
    contributions: number;
    returns: number;
  }>;
}

export interface CreateGoalDto {
  name: string;
  targetAmount: number;
  targetDate: string;
  monthlyContribution: number;
  riskLevel: 'low' | 'medium' | 'high';
  investmentAllocation?: Array<{
    type: string;
    allocation: number;
  }>;
}

export interface UpdateGoalDto extends Partial<CreateGoalDto> {
  status?: 'active' | 'completed' | 'abandoned';
}

export interface GoalSimulationParams {
  targetAmount: number;
  timeHorizon: number; // in months
  monthlyContribution: number;
  riskLevel: 'low' | 'medium' | 'high';
  currentAmount?: number;
  inflationRate?: number;
}

export interface GoalSimulationResult {
  totalMonths: number;
  totalContribution: number;
  totalReturns: number;
  finalAmount: number;
  timeline: Array<{
    month: number;
    amount: number;
    contribution: number;
    returns: number;
    cumulativeContribution: number;
    cumulativeReturns: number;
  }>;
  suggestedMonthlyContribution: number;
  confidenceScore: number;
  riskAnalysis: {
    bestCase: number;
    worstCase: number;
    probability: number;
  };
}

export const goalsApi = {
  // Get all goals
  async getGoals(): Promise<Goal[]> {
    const response = await apiClient.get<Goal[]>('/goals');
    return response.data;
  },

  // Get a single goal by ID
  async getGoalById(id: string): Promise<Goal> {
    const response = await apiClient.get<Goal>(`/goals/${id}`);
    return response.data;
  },

  // Create a new goal
  async createGoal(data: CreateGoalDto): Promise<Goal> {
    const response = await apiClient.post<Goal>('/goals', data);
    return response.data;
  },

  // Update a goal
  async updateGoal(id: string, data: UpdateGoalDto): Promise<Goal> {
    const response = await apiClient.patch<Goal>(`/goals/${id}`, data);
    return response.data;
  },

  // Delete a goal
  async deleteGoal(id: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/goals/${id}`);
    return response.data;
  },

  // Simulate a goal
  async simulateGoal(params: GoalSimulationParams): Promise<GoalSimulationResult> {
    const response = await apiClient.post<GoalSimulationResult>('/goals/simulate', params);
    return response.data;
  },

  // Get goal progress
  async getGoalProgress(goalId: string): Promise<{
    currentAmount: number;
    targetAmount: number;
    progress: number;
    monthsRemaining: number;
    onTrack: boolean;
    monthlyContribution: number;
    requiredMonthlyContribution: number;
    expectedAmount: number;
    expectedReturns: number;
    timeline: Array<{
      date: string;
      amount: number;
      contributions: number;
      returns: number;
    }>;
  }> {
    const response = await apiClient.get(`/goals/${goalId}/progress`);
    return response.data;
  },

  // Update goal progress
  async updateGoalProgress(
    goalId: string,
    data: { currentAmount?: number; additionalContribution?: number }
  ): Promise<Goal> {
    const response = await apiClient.patch(`/goals/${goalId}/progress`, data);
    return response.data;
  },

  // Get goal recommendations
  async getGoalRecommendations(): Promise<{
    recommendedAllocation: Array<{
      type: string;
      allocation: number;
      expectedReturns: number;
      risk: 'low' | 'medium' | 'high';
    }>;
    suggestedGoals: Array<{
      name: string;
      targetAmount: number;
      timeHorizon: number; // in months
      monthlyContribution: number;
      priority: 'high' | 'medium' | 'low';
      confidenceScore: number;
    }>;
  }> {
    const response = await apiClient.get('/goals/recommendations');
    return response.data;
  },

  // Calculate required monthly contribution
  async calculateRequiredContribution(params: {
    targetAmount: number;
    timeHorizon: number; // in months
    currentAmount?: number;
    riskLevel: 'low' | 'medium' | 'high';
    inflationRate?: number;
  }): Promise<{
    requiredMonthlyContribution: number;
    expectedReturns: number;
    expectedAmount: number;
    inflationAdjustedTarget: number;
  }> {
    const response = await apiClient.post('/goals/calculate-contribution', params);
    return response.data;
  },
};
