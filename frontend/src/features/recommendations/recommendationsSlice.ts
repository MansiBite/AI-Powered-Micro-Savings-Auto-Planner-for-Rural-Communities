import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../app/store';
import * as recommendationsApi from '../../services/api/recommendationsApi';
import { InvestmentGoal, InvestmentRecommendation, InvestmentSimulation, RiskAssessment } from '../../services/api/recommendationsApi';

interface RecommendationsState {
  riskProfile: {
    data: RiskAssessment | null;
    loading: boolean;
    error: string | null;
  };
  recommendations: {
    data: InvestmentRecommendation[];
    loading: boolean;
    error: string | null;
  };
  goals: {
    data: InvestmentGoal[];
    loading: boolean;
    error: string | null;
  };
  simulation: {
    data: InvestmentSimulation | null;
    loading: boolean;
    error: string | null;
  };
  activeTab: 'overview' | 'goals' | 'simulator' | 'portfolio';
}

const initialState: RecommendationsState = {
  riskProfile: {
    data: null,
    loading: false,
    error: null,
  },
  recommendations: {
    data: [],
    loading: false,
    error: null,
  },
  goals: {
    data: [],
    loading: false,
    error: null,
  },
  simulation: {
    data: null,
    loading: false,
    error: null,
  },
  activeTab: 'overview',
};

// Async thunks
export const fetchRiskProfile = createAsyncThunk(
  'recommendations/fetchRiskProfile',
  async (_, { rejectWithValue }) => {
    try {
      return await recommendationsApi.getRiskProfile();
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch risk profile');
    }
  }
);

export const fetchRecommendations = createAsyncThunk(
  'recommendations/fetchRecommendations',
  async (params: { riskProfile?: string; investmentHorizon?: number; amount?: number }, { rejectWithValue }) => {
    try {
      return await recommendationsApi.getInvestmentRecommendations(params);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch recommendations');
    }
  }
);

export const fetchInvestmentGoals = createAsyncThunk(
  'recommendations/fetchInvestmentGoals',
  async (_, { rejectWithValue }) => {
    try {
      return await recommendationsApi.getInvestmentGoals();
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch investment goals');
    }
  }
);

export const createInvestmentGoal = createAsyncThunk(
  'recommendations/createInvestmentGoal',
  async (data: {
    name: string;
    targetAmount: number;
    targetDate: string;
    monthlyContribution: number;
    riskLevel: 'low' | 'medium' | 'high';
  }, { rejectWithValue }) => {
    try {
      return await recommendationsApi.createInvestmentGoal(data);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create investment goal');
    }
  }
);

export const simulateInvestment = createAsyncThunk(
  'recommendations/simulateInvestment',
  async (params: {
    initialAmount: number;
    monthlyContribution: number;
    years: number;
    expectedReturn: number;
  }, { rejectWithValue }) => {
    try {
      return await recommendationsApi.simulateInvestment(params);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to simulate investment');
    }
  }
);

const recommendationsSlice = createSlice({
  name: 'recommendations',
  initialState,
  reducers: {
    setActiveTab: (state, action: PayloadAction<RecommendationsState['activeTab']>) => {
      state.activeTab = action.payload;
    },
    clearSimulation: (state) => {
      state.simulation = {
        data: null,
        loading: false,
        error: null,
      };
    },
  },
  extraReducers: (builder) => {
    // Risk Profile
    builder.addCase(fetchRiskProfile.pending, (state) => {
      state.riskProfile.loading = true;
      state.riskProfile.error = null;
    });
    builder.addCase(fetchRiskProfile.fulfilled, (state, action) => {
      state.riskProfile.data = action.payload;
      state.riskProfile.loading = false;
    });
    builder.addCase(fetchRiskProfile.rejected, (state, action) => {
      state.riskProfile.loading = false;
      state.riskProfile.error = action.payload as string;
    });

    // Recommendations
    builder.addCase(fetchRecommendations.pending, (state) => {
      state.recommendations.loading = true;
      state.recommendations.error = null;
    });
    builder.addCase(fetchRecommendations.fulfilled, (state, action) => {
      state.recommendations.data = action.payload;
      state.recommendations.loading = false;
    });
    builder.addCase(fetchRecommendations.rejected, (state, action) => {
      state.recommendations.loading = false;
      state.recommendations.error = action.payload as string;
    });

    // Investment Goals
    builder.addCase(fetchInvestmentGoals.pending, (state) => {
      state.goals.loading = true;
      state.goals.error = null;
    });
    builder.addCase(fetchInvestmentGoals.fulfilled, (state, action) => {
      state.goals.data = action.payload;
      state.goals.loading = false;
    });
    builder.addCase(fetchInvestmentGoals.rejected, (state, action) => {
      state.goals.loading = false;
      state.goals.error = action.payload as string;
    });

    // Create Investment Goal
    builder.addCase(createInvestmentGoal.fulfilled, (state, action) => {
      state.goals.data.push(action.payload);
    });

    // Simulate Investment
    builder.addCase(simulateInvestment.pending, (state) => {
      state.simulation.loading = true;
      state.simulation.error = null;
    });
    builder.addCase(simulateInvestment.fulfilled, (state, action) => {
      state.simulation.data = action.payload;
      state.simulation.loading = false;
    });
    builder.addCase(simulateInvestment.rejected, (state, action) => {
      state.simulation.loading = false;
      state.simulation.error = action.payload as string;
    });
  },
});

// Selectors
export const selectRiskProfile = (state: RootState) => state.recommendations.riskProfile;
export const selectRecommendations = (state: RootState) => state.recommendations.recommendations;
export const selectInvestmentGoals = (state: RootState) => state.recommendations.goals;
export const selectSimulation = (state: RootState) => state.recommendations.simulation;
export const selectActiveTab = (state: RootState) => state.recommendations.activeTab;

// Actions
export const { setActiveTab, clearSimulation } = recommendationsSlice.actions;

export default recommendationsSlice.reducer;
