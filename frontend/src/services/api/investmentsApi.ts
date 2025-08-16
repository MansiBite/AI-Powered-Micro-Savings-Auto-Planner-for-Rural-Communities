import apiClient from './apiClient';

export interface Investment {
  id: string;
  userId: string;
  type: 'mutual_fund' | 'stocks' | 'fixed_deposit' | 'bonds' | 'etf' | 'gold' | 'other';
  name: string;
  amount: number;
  units?: number;
  nav?: number;
  purchaseDate: string;
  currentValue?: number;
  returns?: number;
  returnPercentage?: number;
  status: 'active' | 'sold' | 'matured';
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvestmentDto {
  type: string;
  name: string;
  amount: number;
  units?: number;
  nav?: number;
  purchaseDate: string;
  metadata?: Record<string, any>;
}

export interface UpdateInvestmentDto extends Partial<CreateInvestmentDto> {}

export interface InvestmentPerformance {
  totalInvested: number;
  currentValue: number;
  totalReturns: number;
  returnPercentage: number;
  byType: Array<{
    type: string;
    amount: number;
    percentage: number;
  }>;
  history: Array<{
    date: string;
    value: number;
  }>;
}

export const investmentsApi = {
  // Get all investments
  async getInvestments(): Promise<Investment[]> {
    const response = await apiClient.get<Investment[]>('/investments');
    return response.data;
  },

  // Get a single investment by ID
  async getInvestmentById(id: string): Promise<Investment> {
    const response = await apiClient.get<Investment>(`/investments/${id}`);
    return response.data;
  },

  // Create a new investment
  async createInvestment(data: CreateInvestmentDto): Promise<Investment> {
    const response = await apiClient.post<Investment>('/investments', data);
    return response.data;
  },

  // Update an investment
  async updateInvestment(id: string, data: UpdateInvestmentDto): Promise<Investment> {
    const response = await apiClient.patch<Investment>(`/investments/${id}`, data);
    return response.data;
  },

  // Delete an investment
  async deleteInvestment(id: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/investments/${id}`);
    return response.data;
  },

  // Get investment performance
  async getInvestmentPerformance(): Promise<InvestmentPerformance> {
    const response = await apiClient.get<InvestmentPerformance>('/investments/performance');
    return response.data;
  },

  // Sync with external providers (e.g., MF API, CoinGecko)
  async syncInvestments(): Promise<{ message: string; synced: number }> {
    const response = await apiClient.post<{ message: string; synced: number }>(
      '/investments/sync'
    );
    return response.data;
  },

  // Get investment suggestions based on user profile
  async getInvestmentSuggestions(): Promise<{
    suggestions: Array<{
      type: string;
      name: string;
      risk: 'low' | 'medium' | 'high';
      expectedReturns: number;
      description: string;
      icon: string;
    }>;
  }> {
    const response = await apiClient.get('/investments/suggestions');
    return response.data;
  },

  // Get historical NAV for mutual funds
  async getNavHistory(
    schemeCode: string,
    fromDate?: string,
    toDate?: string
  ): Promise<Array<{ date: string; nav: number }>> {
    const params = new URLSearchParams();
    if (fromDate) params.append('from', fromDate);
    if (toDate) params.append('to', toDate);

    const response = await apiClient.get(
      `/investments/mutual-funds/${schemeCode}/nav-history?${params.toString()}`
    );
    return response.data;
  },

  // Get current NAV for mutual funds
  async getCurrentNav(schemeCode: string): Promise<{ nav: number; date: string }> {
    const response = await apiClient.get(`/investments/mutual-funds/${schemeCode}/nav`);
    return response.data;
  },

  // Search mutual funds
  async searchMutualFunds(query: string): Promise<
    Array<{
      schemeCode: string;
      schemeName: string;
      fundHouse: string;
      category: string;
      nav: number;
      date: string;
    }>
  > {
    const response = await apiClient.get(`/investments/mutual-funds/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },

  // Get crypto prices
  async getCryptoPrices(
    ids: string[],
    vsCurrency: string = 'inr'
  ): Promise<Record<string, { inr: number; inr_24h_change: number }>> {
    const response = await apiClient.get(
      `/investments/crypto/prices?ids=${ids.join(',')}&vs_currency=${vsCurrency}`
    );
    return response.data;
  },

  // Get stock prices
  async getStockPrices(
    symbols: string[],
    exchange: string = 'NSE'
  ): Promise<Record<string, { price: number; change: number; changePercent: number }>> {
    const response = await apiClient.get(
      `/investments/stocks/prices?symbols=${symbols.join(',')}&exchange=${exchange}`
    );
    return response.data;
  },
};
