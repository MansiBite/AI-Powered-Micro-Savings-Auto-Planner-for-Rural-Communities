import { setupApiStore } from '@reduxjs/toolkit/query/react';
import { renderHook } from '@testing-library/react-hooks';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import { Provider } from 'react-redux';
import { userApi } from '../userApiSlice';
import { API_BASE_URL } from '../../../config';

// Mock the config module
jest.mock('../../../config', () => ({
  API_BASE_URL: 'http://test-api.com',
}));

// Create a mock server
const server = setupServer(
  rest.get(`${API_BASE_URL}/api/users/me/profile`, (req, res, ctx) => {
    return res(
      ctx.delay(150),
      ctx.json({
        success: true,
        data: {
          id: '1',
          user_id: 'user-123',
          full_name: 'Test User',
          email: 'test@example.com',
          date_of_birth: '1990-01-01',
          phone_number: '+1234567890',
          address: '123 Test St',
        },
      })
    );
  }),
  rest.patch(`${API_BASE_URL}/api/users/me/profile`, (req, res, ctx) => {
    return res(
      ctx.delay(150),
      ctx.json({
        success: true,
        data: {
          id: '1',
          user_id: 'user-123',
          full_name: 'Updated User',
          email: 'test@example.com',
          date_of_birth: '1990-01-01',
          phone_number: '+1234567890',
          address: '123 Updated St',
        },
      })
    );
  }),
  rest.get(`${API_BASE_URL}/api/users/me/settings`, (req, res, ctx) => {
    return res(
      ctx.delay(150),
      ctx.json({
        success: true,
        data: {
          theme: 'light',
          language: 'en',
          currency: 'USD',
          notifications_enabled: true,
          email_notifications: true,
          push_notifications: true,
          sms_notifications: false,
          two_factor_auth: false,
        },
      })
    );
  }),
  rest.patch(`${API_BASE_URL}/api/users/me/settings`, (req, res, ctx) => {
    return res(
      ctx.delay(150),
      ctx.json({
        success: true,
        data: {
          theme: 'dark',
          language: 'en',
          currency: 'USD',
          notifications_enabled: true,
          email_notifications: true,
          push_notifications: true,
          sms_notifications: false,
          two_factor_auth: true,
        },
      })
    );
  })
);

// Setup and teardown for the mock server
beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  // Clear any test cache between tests
  // @ts-ignore
  storeRef.store.dispatch(userApi.util.resetApiState());
});
afterAll(() => server.close());

// Create a test store with the userApi
const storeRef = setupApiStore(userApi, {
  // Add any additional middleware or reducers here
});

// Helper function to wrap components with the test store
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={storeRef.store}>{children}</Provider>
);

describe('userApi', () => {
  describe('getProfile', () => {
    it('should fetch user profile', async () => {
      const { result, waitForNextUpdate } = renderHook(
        () => userApi.endpoints.getProfile.useQuery(),
        { wrapper }
      );

      // Initial state
      expect(result.current.isLoading).toBe(true);
      expect(result.current.data).toBeUndefined();

      // Wait for the query to resolve
      await waitForNextUpdate({ timeout: 1000 });

      // After query resolves
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual({
        success: true,
        data: {
          id: '1',
          user_id: 'user-123',
          full_name: 'Test User',
          email: 'test@example.com',
          date_of_birth: '1990-01-01',
          phone_number: '+1234567890',
          address: '123 Test St',
        },
      });
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', async () => {
      const { result } = renderHook(
        () => userApi.endpoints.updateProfile.useMutation(),
        { wrapper }
      );

      const updatedProfile = {
        full_name: 'Updated User',
        address: '123 Updated St',
      };

      // Trigger the mutation
      const response = await result.current[0](updatedProfile).unwrap();

      expect(response).toEqual({
        success: true,
        data: {
          id: '1',
          user_id: 'user-123',
          full_name: 'Updated User',
          email: 'test@example.com',
          date_of_birth: '1990-01-01',
          phone_number: '+1234567890',
          address: '123 Updated St',
        },
      });
    });
  });

  describe('getSettings', () => {
    it('should fetch user settings', async () => {
      const { result, waitForNextUpdate } = renderHook(
        () => userApi.endpoints.getSettings.useQuery(),
        { wrapper }
      );

      // Initial state
      expect(result.current.isLoading).toBe(true);
      expect(result.current.data).toBeUndefined();

      // Wait for the query to resolve
      await waitForNextUpdate({ timeout: 1000 });

      // After query resolves
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual({
        success: true,
        data: {
          theme: 'light',
          language: 'en',
          currency: 'USD',
          notifications_enabled: true,
          email_notifications: true,
          push_notifications: true,
          sms_notifications: false,
          two_factor_auth: false,
        },
      });
    });
  });

  describe('updateSettings', () => {
    it('should update user settings', async () => {
      const { result } = renderHook(
        () => userApi.endpoints.updateSettings.useMutation(),
        { wrapper }
      );

      const updatedSettings = {
        theme: 'dark',
        two_factor_auth: true,
      };

      // Trigger the mutation
      const response = await result.current[0](updatedSettings).unwrap();

      expect(response).toEqual({
        success: true,
        data: {
          theme: 'dark',
          language: 'en',
          currency: 'USD',
          notifications_enabled: true,
          email_notifications: true,
          push_notifications: true,
          sms_notifications: false,
          two_factor_auth: true,
        },
      });
    });
  });
});
