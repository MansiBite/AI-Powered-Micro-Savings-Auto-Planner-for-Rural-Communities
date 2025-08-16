import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { investmentsApi, Investment, InvestmentPerformance, CreateInvestmentDto, UpdateInvestmentDto } from '../../services/api/investmentsApi';
import { RootState } from '../../app/store';
import { showSnackbar } from '../ui/snackbarSlice';

interface InvestmentsState {
  investments: Investment[];
  selectedInvestment: Investment | null;
  performance: InvestmentPerformance | null;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
  suggestions: Array<{
    type: string;
    name: string;
    risk: 'low' | 'medium' | 'high';
    expectedReturns: number;
    description: string;
    icon: string;
  }>;
  marketData: {
    mutualFunds: Record<string, { nav: number; date: string }>;
    crypto: Record<string, { inr: number; inr_24h_change: number }>;
    stocks: Record<string, { price: number; change: number; changePercent: number }>;
  };
}

const initialState: InvestmentsState = {
  investments: [],
  selectedInvestment: null,
  performance: null,
  loading: false,
  error: null,
  lastUpdated: null,
  suggestions: [],
  marketData: {
    mutualFunds: {},
    crypto: {},
    stocks: {},
  },
};

// Async thunks
export const fetchInvestments = createAsyncThunk<
  Investment[],
  void,
  { rejectValue: string; state: RootState }
>('investments/fetchAll', async (_, { rejectWithValue, dispatch }) => {
  try {
    const investments = await investmentsApi.getInvestments();
    return investments;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to fetch investments',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch investments');
  }
});

export const fetchInvestmentById = createAsyncThunk<
  Investment,
  string,
  { rejectValue: string; state: RootState }
>('investments/fetchById', async (id, { rejectWithValue, dispatch }) => {
  try {
    const investment = await investmentsApi.getInvestmentById(id);
    return investment;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to fetch investment details',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch investment details');
  }
});

export const createInvestment = createAsyncThunk<
  Investment,
  CreateInvestmentDto,
  { rejectValue: string; state: RootState }
>('investments/create', async (data, { rejectWithValue, dispatch }) => {
  try {
    const investment = await investmentsApi.createInvestment(data);
    dispatch(
      showSnackbar({
        message: 'Investment added successfully',
        severity: 'success',
      })
    );
    return investment;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to create investment',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to create investment');
  }
});

export const updateInvestment = createAsyncThunk<
  Investment,
  { id: string; data: UpdateInvestmentDto },
  { rejectValue: string; state: RootState }
>('investments/update', async ({ id, data }, { rejectWithValue, dispatch }) => {
  try {
    const updatedInvestment = await investmentsApi.updateInvestment(id, data);
    dispatch(
      showSnackbar({
        message: 'Investment updated successfully',
        severity: 'success',
      })
    );
    return updatedInvestment;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to update investment',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to update investment');
  }
});

export const deleteInvestment = createAsyncThunk<
  string,
  string,
  { rejectValue: string; state: RootState }
>('investments/delete', async (id, { rejectWithValue, dispatch }) => {
  try {
    await investmentsApi.deleteInvestment(id);
    dispatch(
      showSnackbar({
        message: 'Investment deleted successfully',
        severity: 'success',
      })
    );
    return id;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to delete investment',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to delete investment');
  }
});

export const fetchInvestmentPerformance = createAsyncThunk<
  InvestmentPerformance,
  void,
  { rejectValue: string; state: RootState }
>('investments/performance', async (_, { rejectWithValue, dispatch }) => {
  try {
    const performance = await investmentsApi.getInvestmentPerformance();
    return performance;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to fetch investment performance',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch investment performance');
  }
});

export const syncInvestments = createAsyncThunk<
  { message: string; synced: number },
  void,
  { rejectValue: string; state: RootState }
>('investments/sync', async (_, { rejectWithValue, dispatch }) => {
  try {
    const result = await investmentsApi.syncInvestments();
    dispatch(
      showSnackbar({
        message: `Synced ${result.synced} investments`,
        severity: 'success',
      })
    );
    return result;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to sync investments',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to sync investments');
  }
});

export const fetchInvestmentSuggestions = createAsyncThunk(
  'investments/suggestions',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const { suggestions } = await investmentsApi.getInvestmentSuggestions();
      return suggestions;
    } catch (error: any) {
      dispatch(
        showSnackbar({
          message: error.response?.data?.message || 'Failed to fetch investment suggestions',
          severity: 'error',
        })
      );
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch investment suggestions');
    }
  }
);

// Slice
const investmentsSlice = createSlice({
  name: 'investments',
  initialState,
  reducers: {
    clearSelectedInvestment: (state) => {
      state.selectedInvestment = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateMarketData: (
      state,
      action: PayloadAction<{
        type: 'mutualFunds' | 'crypto' | 'stocks';
        data: any;
      }>
    ) => {
      const { type, data } = action.payload;
      state.marketData[type] = { ...state.marketData[type], ...data };
    },
  },
  extraReducers: (builder) => {
    // Fetch all investments
    builder
      .addCase(fetchInvestments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvestments.fulfilled, (state, action) => {
        state.loading = false;
        state.investments = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchInvestments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch investment by ID
    builder
      .addCase(fetchInvestmentById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvestmentById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedInvestment = action.payload;
      })
      .addCase(fetchInvestmentById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create investment
    builder
      .addCase(createInvestment.fulfilled, (state, action) => {
        state.investments.push(action.payload);
      });

    // Update investment
    builder
      .addCase(updateInvestment.fulfilled, (state, action) => {
        const index = state.investments.findIndex(
          (inv) => inv.id === action.payload.id
        );
        if (index !== -1) {
          state.investments[index] = action.payload;
        }
        if (state.selectedInvestment?.id === action.payload.id) {
          state.selectedInvestment = action.payload;
        }
      });

    // Delete investment
    builder
      .addCase(deleteInvestment.fulfilled, (state, action) => {
        state.investments = state.investments.filter(
          (inv) => inv.id !== action.payload
        );
        if (state.selectedInvestment?.id === action.payload) {
          state.selectedInvestment = null;
        }
      });

    // Fetch performance
    builder
      .addCase(fetchInvestmentPerformance.fulfilled, (state, action) => {
        state.performance = action.payload;
      });

    // Sync investments
    builder
      .addCase(syncInvestments.fulfilled, (state, action) => {
        state.lastUpdated = new Date().toISOString();
      });

    // Fetch suggestions
    builder
      .addCase(fetchInvestmentSuggestions.fulfilled, (state, action) => {
        state.suggestions = action.payload;
      });
  },
});

// Selectors
export const selectInvestments = (state: RootState) => state.investments.investments;
export const selectSelectedInvestment = (state: RootState) =>
  state.investments.selectedInvestment;
export const selectInvestmentsLoading = (state: RootState) =>
  state.investments.loading;
export const selectInvestmentsError = (state: RootState) => state.investments.error;
export const selectInvestmentPerformance = (state: RootState) =>
  state.investments.performance;
export const selectInvestmentSuggestions = (state: RootState) =>
  state.investments.suggestions;
export const selectMarketData = (state: RootState) => state.investments.marketData;

// Actions
export const { clearSelectedInvestment, clearError, updateMarketData } =
  investmentsSlice.actions;

export default investmentsSlice.reducer;
