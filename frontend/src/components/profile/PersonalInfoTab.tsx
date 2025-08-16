import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Avatar,
  IconButton,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  Badge as BadgeIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format } from 'date-fns';
import InputAdornment from '@mui/material/InputAdornment';

interface PersonalInfoTabProps {
  userProfile: any;
  onSave: (data: any) => Promise<boolean>;
  isMobile: boolean;
  formData: any;
  formErrors: Record<string, string>;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent) => void;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
}

const PersonalInfoTab: React.FC<PersonalInfoTabProps> = ({
  userProfile,
  onSave,
  isMobile,
  formData,
  formErrors,
  handleInputChange,
  handleSubmit,
  setFormData,
}) => {
  const theme = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(
    userProfile?.dateOfBirth ? new Date(userProfile.dateOfBirth) : null
  );

  // Handle date of birth change
  const handleDateChange = (date: Date | null) => {
    setDateOfBirth(date);
    setFormData(prev => ({
      ...prev,
      dateOfBirth: date ? format(date, 'yyyy-MM-dd') : null,
    }));
  };

  // Handle form submission
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSubmit(e);
    if (Object.keys(formErrors).length === 0) {
      setIsEditing(false);
    }
  };

  // Toggle edit mode
  const toggleEditMode = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      // When entering edit mode, initialize form data
      setFormData({
        ...formData,
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        email: userProfile.email || '',
        phoneNumber: userProfile.phoneNumber || '',
        dateOfBirth: userProfile.dateOfBirth || '',
        gender: userProfile.gender || 'prefer_not_to_say',
        address: {
          street: userProfile.address?.street || '',
          city: userProfile.address?.city || '',
          state: userProfile.address?.state || '',
          country: userProfile.address?.country || '',
          postalCode: userProfile.address?.postalCode || '',
        },
      });
      setDateOfBirth(userProfile.dateOfBirth ? new Date(userProfile.dateOfBirth) : null);
    }
  };

  // Calculate user initials for avatar
  const getUserInitials = () => {
    const firstName = formData.firstName || userProfile?.firstName || '';
    const lastName = formData.lastName || userProfile?.lastName || '';
    if (!firstName && !lastName) return 'U';
    return `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase();
  };

  return (
    <Box component="form" onSubmit={handleFormSubmit}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h6" gutterBottom>
            Personal Information
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Update your personal information and contact details
          </Typography>
        </Box>
        {!isEditing ? (
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={toggleEditMode}
            type="button"
          >
            Edit Profile
          </Button>
        ) : (
          <Box display="flex" gap={1}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              type="submit"
            >
              Save Changes
            </Button>
            <Button
              variant="outlined"
              startIcon={<CancelIcon />}
              onClick={toggleEditMode}
              type="button"
            >
              Cancel
            </Button>
          </Box>
        )}
      </Box>
      
      <Divider sx={{ mb: 3 }} />
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={4} md={3}>
          <Box display="flex" flexDirection="column" alignItems="center">
            <Avatar
              src={userProfile?.profileImage}
              sx={{
                width: 120,
                height: 120,
                fontSize: '2.5rem',
                mb: 2,
                bgcolor: isEditing ? theme.palette.grey[400] : theme.palette.primary.main,
              }}
            >
              {getUserInitials()}
            </Avatar>
            {isEditing && (
              <Button
                variant="outlined"
                size="small"
                component="label"
                disabled={!isEditing}
              >
                Change Photo
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => {
                    // Handle file upload
                    const file = e.target.files?.[0];
                    if (file) {
                      // In a real app, you would upload the file and update the user's profile picture
                      console.log('Selected file:', file);
                    }
                  }}
                />
              </Button>
            )}
          </Box>
        </Grid>
        
        <Grid item xs={12} sm={8} md={9}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="First Name"
                name="firstName"
                value={formData.firstName || ''}
                onChange={handleInputChange}
                error={!!formErrors.firstName}
                helperText={formErrors.firstName}
                disabled={!isEditing}
                margin="normal"
                required
                InputProps={{
                  startAdornment: <PersonIcon color="action" sx={{ mr: 1 }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Last Name"
                name="lastName"
                value={formData.lastName || ''}
                onChange={handleInputChange}
                error={!!formErrors.lastName}
                helperText={formErrors.lastName}
                disabled={!isEditing}
                margin="normal"
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email Address"
                name="email"
                type="email"
                value={formData.email || ''}
                onChange={handleInputChange}
                error={!!formErrors.email}
                helperText={formErrors.email}
                disabled
                margin="normal"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon color={formErrors.email ? 'error' : 'action'} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                disabled={!isEditing}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Date of Birth"
                  value={dateOfBirth}
                  onChange={handleDateChange}
                  disabled={!isEditing}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      margin="normal"
                      error={!!formErrors.dateOfBirth}
                      helperText={formErrors.dateOfBirth}
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <InputAdornment position="start">
                            <CalendarIcon color={formErrors.dateOfBirth ? 'error' : 'action'} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Gender"
                name="gender"
                value={formData.gender || 'prefer_not_to_say'}
                onChange={handleInputChange}
                disabled={!isEditing}
                margin="normal"
                SelectProps={{
                  native: true,
                }}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Street Address"
                name="address.street"
                value={formData.address?.street || ''}
                onChange={handleInputChange}
                disabled={!isEditing}
                margin="normal"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocationIcon color={formErrors['address.street'] ? 'error' : 'action'} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="City"
                name="address.city"
                value={formData.address?.city || ''}
                onChange={handleInputChange}
                disabled={!isEditing}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="State/Province"
                name="address.state"
                value={formData.address?.state || ''}
                onChange={handleInputChange}
                disabled={!isEditing}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Postal Code"
                name="address.postalCode"
                value={formData.address?.postalCode || ''}
                onChange={handleInputChange}
                disabled={!isEditing}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Country"
                name="address.country"
                value={formData.address?.country || ''}
                onChange={handleInputChange}
                disabled={!isEditing}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="PAN Number"
                name="panNumber"
                value={formData.panNumber || ''}
                onChange={handleInputChange}
                error={!!formErrors.panNumber}
                helperText={formErrors.panNumber || 'Enter 10-character PAN (e.g., ABCDE1234F)'}
                disabled={!isEditing}
                margin="normal"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BadgeIcon color={formErrors.panNumber ? 'error' : 'action'} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PersonalInfoTab;
