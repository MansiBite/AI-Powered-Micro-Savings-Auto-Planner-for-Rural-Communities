import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { 
  userApi, 
  UserProfile, 
  UpdateProfileDto, 
  ChangePasswordDto, 
  UserPreferences, 
  NotificationPreferences 
} from '../../services/api/userApi';
import { RootState } from '../../app/store';
import { showSnackbar } from '../ui/snackbarSlice';

interface UserState {
  profile: UserProfile | null;
  preferences: UserPreferences | null;
  notificationPreferences: NotificationPreferences | null;
  sessions: Array<{
    id: string;
    ip: string;
    userAgent: string;
    lastUsed: string;
    current: boolean;
  }>;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

const initialState: UserState = {
  profile: null,
  preferences: null,
  notificationPreferences: null,
  sessions: [],
  loading: false,
  error: null,
  lastUpdated: null,
};

// Async thunks
export const fetchUserProfile = createAsyncThunk<
  UserProfile,
  void,
  { rejectValue: string; state: RootState }
>('user/fetchProfile', async (_, { rejectWithValue, dispatch }) => {
  try {
    const profile = await userApi.getProfile();
    return profile;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to fetch user profile',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch user profile');
  }
});

export const updateUserProfile = createAsyncThunk<
  UserProfile,
  UpdateProfileDto,
  { rejectValue: string; state: RootState }
>('user/updateProfile', async (data, { rejectWithValue, dispatch }) => {
  try {
    const updatedProfile = await userApi.updateProfile(data);
    dispatch(
      showSnackbar({
        message: 'Profile updated successfully',
        severity: 'success',
      })
    );
    return updatedProfile;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to update profile',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
  }
});

export const changePassword = createAsyncThunk<
  { message: string },
  ChangePasswordDto,
  { rejectValue: string; state: RootState }
>('user/changePassword', async (data, { rejectWithValue, dispatch }) => {
  try {
    const result = await userApi.changePassword(data);
    dispatch(
      showSnackbar({
        message: 'Password changed successfully',
        severity: 'success',
      })
    );
    return result;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to change password',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to change password');
  }
});

export const updateProfileImage = createAsyncThunk<
  { profileImage: string },
  File,
  { rejectValue: string; state: RootState }
>('user/updateProfileImage', async (file, { rejectWithValue, dispatch }) => {
  try {
    const result = await userApi.updateProfileImage(file);
    dispatch(
      showSnackbar({
        message: 'Profile image updated successfully',
        severity: 'success',
      })
    );
    return result;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to update profile image',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to update profile image');
  }
});

export const deleteProfileImage = createAsyncThunk<
  { message: string },
  void,
  { rejectValue: string; state: RootState }
>('user/deleteProfileImage', async (_, { rejectWithValue, dispatch }) => {
  try {
    const result = await userApi.deleteProfileImage();
    dispatch(
      showSnackbar({
        message: 'Profile image removed',
        severity: 'success',
      })
    );
    return result;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to remove profile image',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to remove profile image');
  }
});

export const fetchUserPreferences = createAsyncThunk<
  UserPreferences,
  void,
  { rejectValue: string; state: RootState }
>('user/fetchPreferences', async (_, { rejectWithValue, dispatch }) => {
  try {
    const preferences = await userApi.getPreferences();
    return preferences;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to fetch preferences',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch preferences');
  }
});

export const updateUserPreferences = createAsyncThunk<
  UserPreferences,
  Partial<UserPreferences>,
  { rejectValue: string; state: RootState }
>('user/updatePreferences', async (data, { rejectWithValue, dispatch }) => {
  try {
    const updatedPreferences = await userApi.updatePreferences(data);
    dispatch(
      showSnackbar({
        message: 'Preferences updated successfully',
        severity: 'success',
      })
    );
    return updatedPreferences;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to update preferences',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to update preferences');
  }
});

export const fetchNotificationPreferences = createAsyncThunk<
  NotificationPreferences,
  void,
  { rejectValue: string; state: RootState }
>('user/fetchNotificationPreferences', async (_, { rejectWithValue, dispatch }) => {
  try {
    const preferences = await userApi.getNotificationPreferences();
    return preferences;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to fetch notification preferences',
        severity: 'error',
      })
    );
    return rejectWithValue(
      error.response?.data?.message || 'Failed to fetch notification preferences'
    );
  }
});

export const updateNotificationPreferences = createAsyncThunk<
  NotificationPreferences,
  Partial<NotificationPreferences>,
  { rejectValue: string; state: RootState }
>(
  'user/updateNotificationPreferences',
  async (data, { rejectWithValue, dispatch }) => {
    try {
      const updatedPreferences = await userApi.updateNotificationPreferences(data);
      dispatch(
        showSnackbar({
          message: 'Notification preferences updated',
          severity: 'success',
        })
      );
      return updatedPreferences;
    } catch (error: any) {
      dispatch(
        showSnackbar({
          message: error.response?.data?.message || 'Failed to update notification preferences',
          severity: 'error',
        })
      );
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update notification preferences'
      );
    }
  }
);

export const fetchUserSessions = createAsyncThunk<
  Array<{
    id: string;
    ip: string;
    userAgent: string;
    lastUsed: string;
    current: boolean;
  }>,
  void,
  { rejectValue: string; state: RootState }
>('user/fetchSessions', async (_, { rejectWithValue, dispatch }) => {
  try {
    const sessions = await userApi.getSessions();
    return sessions;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to fetch sessions',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch sessions');
  }
});

export const revokeSession = createAsyncThunk<
  { message: string; sessionId: string },
  string,
  { rejectValue: string; state: RootState }
>('user/revokeSession', async (sessionId, { rejectWithValue, dispatch }) => {
  try {
    const result = await userApi.revokeSession(sessionId);
    dispatch(
      showSnackbar({
        message: 'Session revoked successfully',
        severity: 'success',
      })
    );
    return { ...result, sessionId };
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to revoke session',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to revoke session');
  }
});

export const revokeAllSessions = createAsyncThunk<
  { message: string },
  void,
  { rejectValue: string; state: RootState }
>('user/revokeAllSessions', async (_, { rejectWithValue, dispatch }) => {
  try {
    const result = await userApi.revokeAllSessions();
    dispatch(
      showSnackbar({
        message: 'All other sessions have been revoked',
        severity: 'success',
      })
    );
    return result;
  } catch (error: any) {
    dispatch(
      showSnackbar({
        message: error.response?.data?.message || 'Failed to revoke sessions',
        severity: 'error',
      })
    );
    return rejectWithValue(error.response?.data?.message || 'Failed to revoke sessions');
  }
});

// Slice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUserError: (state) => {
      state.error = null;
    },
    resetUserState: () => initialState,
  },
  extraReducers: (builder) => {
    // Fetch user profile
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update user profile
    builder
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.lastUpdated = new Date().toISOString();
      });

    // Update profile image
    builder
      .addCase(updateProfileImage.fulfilled, (state, action) => {
        if (state.profile) {
          state.profile.profileImage = action.payload.profileImage;
          state.lastUpdated = new Date().toISOString();
        }
      });

    // Delete profile image
    builder
      .addCase(deleteProfileImage.fulfilled, (state) => {
        if (state.profile) {
          state.profile.profileImage = undefined;
          state.lastUpdated = new Date().toISOString();
        }
      });

    // Fetch user preferences
    builder
      .addCase(fetchUserPreferences.fulfilled, (state, action) => {
        state.preferences = action.payload;
      });

    // Update user preferences
    builder
      .addCase(updateUserPreferences.fulfilled, (state, action) => {
        state.preferences = action.payload;
      });

    // Fetch notification preferences
    builder
      .addCase(fetchNotificationPreferences.fulfilled, (state, action) => {
        state.notificationPreferences = action.payload;
      });

    // Update notification preferences
    builder
      .addCase(updateNotificationPreferences.fulfilled, (state, action) => {
        state.notificationPreferences = action.payload;
      });

    // Fetch user sessions
    builder
      .addCase(fetchUserSessions.fulfilled, (state, action) => {
        state.sessions = action.payload;
      });

    // Revoke session
    builder
      .addCase(revokeSession.fulfilled, (state, action) => {
        state.sessions = state.sessions.filter(
          (session) => session.id !== action.payload.sessionId
        );
      });

    // Revoke all sessions
    builder
      .addCase(revokeAllSessions.fulfilled, (state) => {
        // Keep only the current session
        state.sessions = state.sessions.filter((session) => session.current);
      });
  },
});

// Selectors
export const selectUserProfile = (state: RootState) => state.user.profile;
export const selectUserPreferences = (state: RootState) => state.user.preferences;
export const selectNotificationPreferences = (state: RootState) =>
  state.user.notificationPreferences;
export const selectUserSessions = (state: RootState) => state.user.sessions;
export const selectUserLoading = (state: RootState) => state.user.loading;
export const selectUserError = (state: RootState) => state.user.error;

// Actions
export const { clearUserError, resetUserState } = userSlice.actions;

export default userSlice.reducer;
