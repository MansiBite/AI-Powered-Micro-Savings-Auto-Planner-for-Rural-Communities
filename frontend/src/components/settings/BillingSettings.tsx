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
  OutlinedInput,
  InputAdornment,
  IconButton,
  MenuItem,
  FormHelperText,
  Paper,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  AlertTitle,
  Collapse,
  CircularProgress,
  useMediaQuery,
} from '@mui/material';
import {
  CreditCard as CreditCardIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  AttachMoney as AttachMoneyIcon,
  Receipt as ReceiptIcon,
  Payment as PaymentIcon,
  Event as EventIcon,
  CalendarToday as CalendarTodayIcon,
  CardMembership as CardMembershipIcon,
  AccountBalanceWallet as AccountBalanceWalletIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Types
interface PaymentMethod {
  id: string;
  type: 'card' | 'bank' | 'upi';
  last4: string;
  brand: string;
  expiry: string;
  isDefault: boolean;
}

interface BillingHistory {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  invoiceId: string;
}

interface BillingSettingsProps {
  onSave: () => void;
}

// Mock payment methods
const mockPaymentMethods: PaymentMethod[] = [
  {
    id: '1',
    type: 'card',
    last4: '4242',
    brand: 'visa',
    expiry: '12/25',
    isDefault: true,
  },
  {
    id: '2',
    type: 'upi',
    last4: 'upi@example',
    brand: 'upi',
    expiry: '',
    isDefault: false,
  },
];

// Mock billing history
const mockBillingHistory: BillingHistory[] = [
  {
    id: '1',
    date: '2025-02-15',
    description: 'Premium Subscription',
    amount: 499,
    status: 'completed',
    invoiceId: 'INV-2025-001',
  },
  {
    id: '2',
    date: '2025-01-15',
    description: 'Premium Subscription',
    amount: 499,
    status: 'completed',
    invoiceId: 'INV-2025-000',
  },
  {
    id: '3',
    date: '2024-12-15',
    description: 'Premium Subscription',
    amount: 499,
    status: 'completed',
    invoiceId: 'INV-2024-012',
  },
];

const BillingSettings: React.FC<BillingSettingsProps> = ({ onSave }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(mockPaymentMethods);
  const [billingHistory] = useState<BillingHistory[]>(mockBillingHistory);

  // Formik for adding a new payment method
  const paymentMethodFormik = useFormik({
    initialValues: {
      cardNumber: '',
      cardName: '',
      expiryDate: '',
      cvv: '',
      isDefault: false,
    },
    validationSchema: Yup.object({
      cardNumber: Yup.string()
        .matches(/^\d{16}$/, 'Card number must be 16 digits')
        .required('Card number is required'),
      cardName: Yup.string().required('Cardholder name is required'),
      expiryDate: Yup.string()
        .matches(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, 'Invalid expiry date (MM/YY)')
        .required('Expiry date is required'),
      cvv: Yup.string()
        .matches(/^\d{3,4}$/, 'CVV must be 3 or 4 digits')
        .required('CVV is required'),
      isDefault: Yup.boolean(),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1500));
        
        // In a real app, you would send this to your payment processor
        console.log('Payment method added:', values);
        
        // Add the new payment method to the list
        const newPaymentMethod: PaymentMethod = {
          id: Math.random().toString(36).substr(2, 9),
          type: 'card',
          last4: values.cardNumber.slice(-4),
          brand: 'visa', // This would be determined by the card number in a real app
          expiry: values.expiryDate,
          isDefault: values.isDefault,
        };
        
        // Update the payment methods list
        const updatedMethods = values.isDefault
          ? paymentMethods.map(method => ({ ...method, isDefault: false }))
          : [...paymentMethods];
          
        setPaymentMethods([...updatedMethods, newPaymentMethod]);
        
        // Reset form and show success message
        paymentMethodFormik.resetForm();
        setShowAddCard(false);
        setShowSuccess(true);
        onSave();
        
        // Hide success message after 5 seconds
        setTimeout(() => setShowSuccess(false), 5000);
      } catch (error) {
        console.error('Error adding payment method:', error);
      } finally {
        setIsLoading(false);
      }
    },
  });

  // Handle delete payment method
  const handleDeleteClick = (method: PaymentMethod) => {
    setSelectedPaymentMethod(method);
    setShowDeleteDialog(true);
  };

  // Confirm delete payment method
  const confirmDeletePaymentMethod = () => {
    if (selectedPaymentMethod) {
      // In a real app, you would make an API call to delete the payment method
      setPaymentMethods(paymentMethods.filter(method => method.id !== selectedPaymentMethod.id));
      setShowDeleteDialog(false);
      setSelectedPaymentMethod(null);
      setShowSuccess(true);
      onSave();
      // Hide success message after 5 seconds
      setTimeout(() => setShowSuccess(false), 5000);
    }
  };

  // Handle set as default payment method
  const handleSetAsDefault = (methodId: string) => {
    // In a real app, you would make an API call to update the default payment method
    const updatedMethods = paymentMethods.map(method => ({
      ...method,
      isDefault: method.id === methodId,
    }));
    
    setPaymentMethods(updatedMethods);
    setShowSuccess(true);
    onSave();
    // Hide success message after 5 seconds
    setTimeout(() => setShowSuccess(false), 5000);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Get payment method icon
  const getPaymentMethodIcon = (type: string) => {
    switch (type) {
      case 'card':
        return <CreditCardIcon />;
      case 'upi':
        return <PaymentIcon />;
      case 'bank':
        return <AccountBalanceWalletIcon />;
      default:
        return <PaymentIcon />;
    }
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
          Your billing information has been updated successfully.
        </Alert>
      </Collapse>

      {/* Payment Methods */}
      <Paper elevation={0} sx={{ p: 3, mb: 4, border: `1px solid ${theme.palette.divider}` }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6">Payment Methods</Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setShowAddCard(true)}
          >
            Add Payment Method
          </Button>
        </Box>
        
        <Divider sx={{ mb: 3 }} />
        
        {paymentMethods.length === 0 ? (
          <Box textAlign="center" py={4}>
            <CreditCardIcon color="action" sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h6" gutterBottom>No payment methods</Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              You haven't added any payment methods yet.
            </Typography>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => setShowAddCard(true)}
            >
              Add Payment Method
            </Button>
          </Box>
        ) : (
          <List>
            {paymentMethods.map((method) => (
              <ListItem 
                key={method.id} 
                sx={{ 
                  border: `1px solid ${theme.palette.divider}`, 
                  mb: 2, 
                  borderRadius: 1,
                  '&:hover': {
                    boxShadow: theme.shadows[1],
                  },
                }}
              >
                <ListItemIcon>
                  {getPaymentMethodIcon(method.type)}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" flexWrap="wrap">
                      <Typography variant="subtitle1" component="span" sx={{ mr: 1 }}>
                        {method.brand === 'visa' ? 'Visa' : method.brand === 'upi' ? 'UPI' : 'Card'} 
                        ending in {method.last4}
                      </Typography>
                      {method.isDefault && (
                        <Chip 
                          label="Default" 
                          size="small" 
                          color="primary" 
                          variant="outlined"
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    method.type === 'card' 
                      ? `Expires ${method.expiry}` 
                      : method.brand
                  }
                />
                <ListItemSecondaryAction>
                  <Box display="flex" gap={1}>
                    {!method.isDefault && (
                      <Button
                        size="small"
                        onClick={() => handleSetAsDefault(method.id)}
                        disabled={isLoading}
                      >
                        Set as Default
                      </Button>
                    )}
                    <IconButton
                      edge="end"
                      onClick={() => handleDeleteClick(method)}
                      disabled={isLoading || method.isDefault}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      {/* Billing History */}
      <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}` }}>
        <Typography variant="h6" gutterBottom>Billing History</Typography>
        <Divider sx={{ mb: 3 }} />
        
        {billingHistory.length === 0 ? (
          <Box textAlign="center" py={4}>
            <ReceiptIcon color="action" sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h6" gutterBottom>No billing history</Typography>
            <Typography variant="body2" color="text.secondary">
              You don't have any billing history yet.
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table size={isMobile ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Invoice</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {billingHistory.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center">
                        <CalendarTodayIcon color="action" fontSize="small" sx={{ mr: 1 }} />
                        {new Date(item.date).toLocaleDateString()}
                      </Box>
                    </TableCell>
                    <TableCell>{item.description}</TableCell>
                    <TableCell align="right">{formatCurrency(item.amount)}</TableCell>
                    <TableCell>
                      <Chip 
                        label={item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        color={
                          item.status === 'completed' ? 'success' : 
                          item.status === 'pending' ? 'warning' : 'error'
                        }
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        startIcon={<ReceiptIcon fontSize="small" />}
                        onClick={() => console.log('Download invoice:', item.invoiceId)}
                      >
                        {item.invoiceId}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Add Payment Method Dialog */}
      <Dialog open={showAddCard} onClose={() => setShowAddCard(false)} maxWidth="sm" fullWidth>
        <form onSubmit={paymentMethodFormik.handleSubmit}>
          <DialogTitle>Add Payment Method</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  id="cardNumber"
                  name="cardNumber"
                  label="Card Number"
                  value={paymentMethodFormik.values.cardNumber}
                  onChange={paymentMethodFormik.handleChange}
                  onBlur={paymentMethodFormik.handleBlur}
                  error={
                    paymentMethodFormik.touched.cardNumber &&
                    Boolean(paymentMethodFormik.errors.cardNumber)
                  }
                  helperText={
                    paymentMethodFormik.touched.cardNumber &&
                    paymentMethodFormik.errors.cardNumber
                  }
                  placeholder="1234 5678 9012 3456"
                  InputProps={{
                    startAdornment: <CreditCardIcon color="action" sx={{ mr: 1 }} />,
                  }}
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  id="cardName"
                  name="cardName"
                  label="Name on Card"
                  value={paymentMethodFormik.values.cardName}
                  onChange={paymentMethodFormik.handleChange}
                  onBlur={paymentMethodFormik.handleBlur}
                  error={
                    paymentMethodFormik.touched.cardName &&
                    Boolean(paymentMethodFormik.errors.cardName)
                  }
                  helperText={
                    paymentMethodFormik.touched.cardName &&
                    paymentMethodFormik.errors.cardName
                  }
                  placeholder="John Doe"
                />
              </Grid>
              
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  id="expiryDate"
                  name="expiryDate"
                  label="Expiry Date"
                  value={paymentMethodFormik.values.expiryDate}
                  onChange={paymentMethodFormik.handleChange}
                  onBlur={paymentMethodFormik.handleBlur}
                  error={
                    paymentMethodFormik.touched.expiryDate &&
                    Boolean(paymentMethodFormik.errors.expiryDate)
                  }
                  helperText={
                    paymentMethodFormik.touched.expiryDate &&
                    paymentMethodFormik.errors.expiryDate
                  }
                  placeholder="MM/YY"
                  InputProps={{
                    startAdornment: <EventIcon color="action" sx={{ mr: 1 }} />,
                  }}
                />
              </Grid>
              
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  id="cvv"
                  name="cvv"
                  label="CVV"
                  type="password"
                  value={paymentMethodFormik.values.cvv}
                  onChange={paymentMethodFormik.handleChange}
                  onBlur={paymentMethodFormik.handleBlur}
                  error={
                    paymentMethodFormik.touched.cvv &&
                    Boolean(paymentMethodFormik.errors.cvv)
                  }
                  helperText={
                    paymentMethodFormik.touched.cvv &&
                    paymentMethodFormik.errors.cvv
                  }
                  placeholder="123"
                  InputProps={{
                    startAdornment: <LockIcon color="action" sx={{ mr: 1 }} />,
                  }}
                />
              </Grid>
              
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={paymentMethodFormik.values.isDefault}
                      onChange={paymentMethodFormik.handleChange}
                      name="isDefault"
                      color="primary"
                    />
                  }
                  label="Set as default payment method"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button 
              onClick={() => {
                setShowAddCard(false);
                paymentMethodFormik.resetForm();
              }}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              color="primary"
              disabled={isLoading || !paymentMethodFormik.isValid || !paymentMethodFormik.dirty}
              startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
            >
              {isLoading ? 'Saving...' : 'Save Payment Method'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Remove Payment Method</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to remove this payment method? This action cannot be undone.
          </DialogContentText>
          {selectedPaymentMethod && (
            <Box mt={2} p={2} bgcolor="action.hover" borderRadius={1}>
              <Typography variant="subtitle2">
                {selectedPaymentMethod.brand === 'visa' ? 'Visa' : 'Card'} 
                ending in {selectedPaymentMethod.last4}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Expires {selectedPaymentMethod.expiry}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={() => setShowDeleteDialog(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button 
            onClick={confirmDeletePaymentMethod}
            color="error"
            variant="contained"
            disabled={isLoading}
            startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <DeleteIcon />}
          >
            {isLoading ? 'Removing...' : 'Remove'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BillingSettings;
