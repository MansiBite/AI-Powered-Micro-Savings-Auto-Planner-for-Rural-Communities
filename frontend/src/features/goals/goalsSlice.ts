import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { 
  goalsApi, 
  Goal, 
  CreateGoalDto, 
  UpdateGoalDto, 
  GoalSimulationParams, 
  GoalSimulationResult 
} from '../../services/api/goalsApi';
import { RootState } from '../../app/store';
import { showSnackbar } from '../ui/snackbarSlice';

interface GoalsState {
  goals: Goal[];
  selectedGoal: Goal | null;
  simulation: GoalSimulationResult | null;
  recommendations: {
    recommendedAllocation: Array<{
      type: string;
      allocation: number;
      expectedReturns: number;
      risk: 'low' | 'medium' | 'high';
    }>;
    suggestedGoals: Array<{
      name: string;
      targetAmount: number;
      timeHorizon: number;
      monthlyContribution: number;
      priority: 'high' | 'medium' | 'low';
      confidenceScore: number;
    }>;
  } | null;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

const initialState: GoalsState = {
  goals: [],
  selectedGoal: null,
  simulation: null,
  recommendations: null,
  loading: false,
  error: null,
  lastUpdated: null,
};

// Async thunks
export const fetchGoals = createAsyncThunk<
  Goal[],
  void,
  { rejectValue: string; state: RootState }
>('goals/fetchAll', async (_, { rejectWithValue, dispatch }) => {
  try {
    const goals = await goalsApi.getGoals();
    return goals;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to fetch goals',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch goals');
  }
});

export const fetchGoalById = createAsyncThunk<
  Goal,
  string,
  { rejectValue: string; state: RootState }
>('goals/fetchById', async (id, { rejectWithValue, dispatch }) => {
  try {
    const goal = await goalsApi.getGoalById(id);
    return goal;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to fetch goal details',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch goal details');
  }
});

export const createGoal = createAsyncThunk<
  Goal,
  CreateGoalDto,
  { rejectValue: string; state: RootState }
>('goals/create', async (data, { rejectWithValue, dispatch }) => {
  try {
    const goal = await goalsApi.createGoal(data);
    dispatch(
      showSnackbar({
        message: 'Goal created successfully',
        severity: 'success',
      })
    );
    return goal;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to create goal',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to create goal');
  }
});

export const updateGoal = createAsyncThunk<
  Goal,
  { id: string; data: UpdateGoalDto },
  { rejectValue: string; state: RootState }
>('goals/update', async ({ id, data }, { rejectWithValue, dispatch }) => {
  try {
    const updatedGoal = await goalsApi.updateGoal(id, data);
    dispatch(
      showSnackbar({
        message: 'Goal updated successfully',
        severity: 'success',
      })
    );
    return updatedGoal;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to update goal',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to update goal');
  }
});

export const deleteGoal = createAsyncThunk<
  string,
  string,
  { rejectValue: string; state: RootState }
>('goals/delete', async (id, { rejectWithValue, dispatch }) => {
  try {
    await goalsApi.deleteGoal(id);
    dispatch(
      showSnackbar({
        message: 'Goal deleted successfully',
        severity: 'success',
      })
    );
    return id;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to delete goal',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to delete goal');
  }
});

export const simulateGoal = createAsyncThunk<
  GoalSimulationResult,
  GoalSimulationParams,
  { rejectValue: string; state: RootState }
>('goals/simulate', async (params, { rejectWithValue, dispatch }) => {
  try {
    const result = await goalsApi.simulateGoal(params);
    return result;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to simulate goal',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to simulate goal');
  }
});

export const fetchGoalRecommendations = createAsyncThunk(
  'goals/recommendations',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const recommendations = await goalsApi.getGoalRecommendations();
      return recommendations;
    } catch (error: any) {
      dispatch(
        showSnackbar({
          message: error.response?.data?.message || 'Failed to fetch goal recommendations',
          severity: 'error',
        })
      );
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch goal recommendations');
    }
  }
);

// Slice
const goalsSlice = createSlice({
  name: 'goals',
  initialState,
  reducers: {
    clearSelectedGoal: (state) => {
      state.selectedGoal = null;
    },
    clearSimulation: (state) => {
      state.simulation = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all goals
    builder
      .addCase(fetchGoals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGoals.fulfilled, (state, action) => {
        state.loading = false;
        state.goals = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchGoals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch goal by ID
    builder
      .addCase(fetchGoalById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGoalById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedGoal = action.payload;
      })
      .addCase(fetchGoalById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create goal
    builder
      .addCase(createGoal.fulfilled, (state, action) => {
        state.goals.push(action.payload);
      });

    // Update goal
    builder
      .addCase(updateGoal.fulfilled, (state, action) => {
        const index = state.goals.findIndex(
          (goal) => goal.id === action.payload.id
        );
        if (index !== -1) {
          state.goals[index] = action.payload;
        }
        if (state.selectedGoal?.id === action.payload.id) {
          state.selectedGoal = action.payload;
        }
      });

    // Delete goal
    builder
      .addCase(deleteGoal.fulfilled, (state, action) => {
        state.goals = state.goals.filter(
          (goal) => goal.id !== action.payload
        );
        if (state.selectedGoal?.id === action.payload) {
          state.selectedGoal = null;
        }
      });

    // Simulate goal
    builder
      .addCase(simulateGoal.fulfilled, (state, action) => {
        state.simulation = action.payload;
      });

    // Fetch recommendations
    builder
      .addCase(fetchGoalRecommendations.fulfilled, (state, action) => {
        state.recommendations = action.payload;
      });
  },
});

// Selectors
export const selectGoals = (state: RootState) => state.goals.goals;
export const selectSelectedGoal = (state: RootState) => state.goals.selectedGoal;
export const selectGoalSimulation = (state: RootState) => state.goals.simulation;
export const selectGoalRecommendations = (state: RootState) => state.goals.recommendations;
export const selectGoalsLoading = (state: RootState) => state.goals.loading;
export const selectGoalsError = (state: RootState) => state.goals.error;

// Actions
export const { clearSelectedGoal, clearSimulation, clearError } = goalsSlice.actions;

export default goalsSlice.reducer;
