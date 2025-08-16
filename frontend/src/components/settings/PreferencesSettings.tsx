import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Typography,
  Divider,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  FormControlLabel,
  Switch,
  Grid,
  Paper,
  Alert,
  AlertTitle,
  Collapse,
  CircularProgress,
  useMediaQuery,
} from '@mui/material';
import {
  Language as LanguageIcon,
  Palette as PaletteIcon,
  TextFields as TextFieldsIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';

// Types
interface PreferencesSettingsProps {
  onSave: () => void;
}

// Theme options
const themeOptions = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System Default' },
];

// Language options
const languageOptions = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिंदी' },
  { value: 'mr', label: 'मराठी' },
  { value: 'ta', label: 'தமிழ்' },
  { value: 'te', label: 'తెలుగు' },
  { value: 'kn', label: 'ಕನ್ನಡ' },
  { value: 'ml', label: 'മലയാളം' },
  { value: 'bn', label: 'বাংলা' },
  { value: 'gu', label: 'ગુજરાતી' },
  { value: 'pa', label: 'ਪੰਜਾਬੀ' },
];

// Date format options
const dateFormatOptions = [
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
  { value: 'DD MMM YYYY', label: 'DD MMM YYYY' },
];

// Currency options
const currencyOptions = [
  { value: 'INR', label: 'Indian Rupee (₹)' },
  { value: 'USD', label: 'US Dollar ($)' },
  { value: 'EUR', label: 'Euro (€)' },
  { value: 'GBP', label: 'British Pound (£)' },
  { value: 'JPY', label: 'Japanese Yen (¥)' },
];

const PreferencesSettings: React.FC<PreferencesSettingsProps> = ({ onSave }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Formik form
  const formik = useFormik({
    initialValues: {
      theme: 'light',
      language: 'en',
      dateFormat: 'DD/MM/YYYY',
      currency: 'INR',
      compactMode: false,
      reduceAnimations: false,
      showMarketData: true,
      showNews: true,
      showPortfolioSummary: true,
    },
    validationSchema: Yup.object({
      theme: Yup.string().required('Theme is required'),
      language: Yup.string().required('Language is required'),
      dateFormat: Yup.string().required('Date format is required'),
      currency: Yup.string().required('Currency is required'),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        console.log('Preferences saved:', values);
        setShowSuccess(true);
        onSave();
        // Hide success message after 5 seconds
        setTimeout(() => setShowSuccess(false), 5000);
      } catch (error) {
        console.error('Error saving preferences:', error);
      } finally {
        setIsLoading(false);
      }
    },
  });

  // Handle reset to defaults
  const handleReset = () => {
    formik.resetForm({
      values: {
        theme: 'light',
        language: 'en',
        dateFormat: 'DD/MM/YYYY',
        currency: 'INR',
        compactMode: false,
        reduceAnimations: false,
        showMarketData: true,
        showNews: true,
        showPortfolioSummary: true,
      },
    });
  };

  return (
    <Box>
      <Collapse in={showSuccess}>
        <Alert
          severity="success"
          sx={{ mb: 3 }}
          onClose={() => setShowSuccess(false)}
        >
          <AlertTitle>Success</AlertTitle>
          Your preferences have been saved successfully.
        </Alert>
      </Collapse>

      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          {/* Display & Language */}
          <Grid item xs={12}>
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}` }}>
              <Box display="flex" alignItems="center" mb={2}>
                <PaletteIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Display & Language</Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel id="theme-label">Theme</InputLabel>
                    <Select
                      labelId="theme-label"
                      id="theme"
                      name="theme"
                      value={formik.values.theme}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      label="Theme"
                    >
                      {themeOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText>Choose your preferred color scheme</FormHelperText>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel id="language-label">Language</InputLabel>
                    <Select
                      labelId="language-label"
                      id="language"
                      name="language"
                      value={formik.values.language}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      label="Language"
                      startAdornment={<LanguageIcon color="action" sx={{ mr: 1 }} />}
                    >
                      {languageOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText>Select your preferred language</FormHelperText>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel id="date-format-label">Date Format</InputLabel>
                    <Select
                      labelId="date-format-label"
                      id="dateFormat"
                      name="dateFormat"
                      value={formik.values.dateFormat}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      label="Date Format"
                      startAdornment={<TextFieldsIcon color="action" sx={{ mr: 1 }} />}
                    >
                      {dateFormatOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label} ({new Date().toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                          })})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel id="currency-label">Currency</InputLabel>
                    <Select
                      labelId="currency-label"
                      id="currency"
                      name="currency"
                      value={formik.values.currency}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      label="Currency"
                    >
                      {currencyOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText>Display all amounts in this currency</FormHelperText>
                  </FormControl>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
          
          {/* Display Preferences */}
          <Grid item xs={12}>
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}` }}>
              <Typography variant="h6" gutterBottom>Display Preferences</Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formik.values.compactMode}
                        onChange={formik.handleChange}
                        name="compactMode"
                        color="primary"
                      />
                    }
                    label="Compact Mode"
                  />
                  <FormHelperText>Use a more compact layout with smaller text and spacing</FormHelperText>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formik.values.reduceAnimations}
                        onChange={formik.handleChange}
                        name="reduceAnimations"
                        color="primary"
                      />
                    }
                    label="Reduce Animations"
                  />
                  <FormHelperText>Reduce motion and animations for better performance</FormHelperText>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
          
          {/* Content Preferences */}
          <Grid item xs={12}>
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}` }}>
              <Typography variant="h6" gutterBottom>Content Preferences</Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formik.values.showMarketData}
                        onChange={formik.handleChange}
                        name="showMarketData"
                        color="primary"
                      />
                    }
                    label="Show Market Data"
                  />
                  <FormHelperText>Display market data and stock prices</FormHelperText>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formik.values.showNews}
                        onChange={formik.handleChange}
                        name="showNews"
                        color="primary"
                      />
                    }
                    label="Show News Feed"
                  />
                  <FormHelperText>Display financial news and updates</FormHelperText>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formik.values.showPortfolioSummary}
                        onChange={formik.handleChange}
                        name="showPortfolioSummary"
                        color="primary"
                      />
                    }
                    label="Show Portfolio Summary"
                  />
                  <FormHelperText>Display portfolio summary on dashboard</FormHelperText>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
          
          {/* Action Buttons */}
          <Grid item xs={12}>
            <Box display="flex" justifyContent="flex-end" gap={2} mt={2}>
              <Button
                type="button"
                variant="outlined"
                onClick={handleReset}
                disabled={isLoading}
                startIcon={<CancelIcon />}
              >
                Reset to Defaults
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={isLoading || !formik.dirty}
                startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
              >
                {isLoading ? 'Saving...' : 'Save Preferences'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default PreferencesSettings;
