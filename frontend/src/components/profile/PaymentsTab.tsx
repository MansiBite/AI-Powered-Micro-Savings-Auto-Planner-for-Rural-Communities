import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Paper, 
  Divider, 
  List, 
  ListItem, 
  ListItemIcon, 
  ListItemText, 
  IconButton,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useTheme,
  useMediaQuery,
  Card,
  CardContent,
  CardHeader,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Alert,
  AlertTitle,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Add as AddIcon,
  CreditCard as CreditCardIcon,
  AccountBalance as BankIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Payment as PaymentIcon,
  Info as InfoIcon,
} from '@mui/icons-material';

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank' | 'upi';
  last4?: string;
  bankName?: string;
  upiId?: string;
  isDefault: boolean;
  expiryDate?: string;
}

const PaymentsTab: React.FC<{ userProfile: any; isMobile: boolean }> = ({ 
  userProfile,
  isMobile 
}) => {
  const theme = useTheme();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      last4: '4242',
      expiryDate: '04/25',
      isDefault: true,
    },
    {
      id: '2',
      type: 'bank',
      bankName: 'HDFC Bank',
      last4: '5678',
      isDefault: false,
    },
    {
      id: '3',
      type: 'upi',
      upiId: 'user@upi',
      isDefault: false,
    },
  ]);

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info' | 'warning',
  });
  const [newPaymentMethod, setNewPaymentMethod] = useState<{
    type: 'card' | 'bank' | 'upi';
    cardNumber?: string;
    expiryDate?: string;
    cvv?: string;
    nameOnCard?: string;
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    upiId?: string;
  }>({ type: 'card' });

  const handleAddPaymentMethod = () => {
    // In a real app, this would validate and save to the backend
    const newMethod: PaymentMethod = {
      id: Math.random().toString(36).substr(2, 9),
      type: newPaymentMethod.type,
      isDefault: paymentMethods.length === 0,
      ...(newPaymentMethod.type === 'card' && {
        last4: newPaymentMethod.cardNumber?.slice(-4),
        expiryDate: newPaymentMethod.expiryDate,
      }),
      ...(newPaymentMethod.type === 'bank' && {
        bankName: newPaymentMethod.bankName,
        last4: newPaymentMethod.accountNumber?.slice(-4),
      }),
      ...(newPaymentMethod.type === 'upi' && {
        upiId: newPaymentMethod.upiId,
      }),
    };

    setPaymentMethods([...paymentMethods, newMethod]);
    setOpenAddDialog(false);
    setNewPaymentMethod({ type: 'card' });
    showSnackbar('Payment method added successfully!', 'success');
  };

  const handleDeletePaymentMethod = () => {
    if (!selectedMethod) return;
    
    setPaymentMethods(paymentMethods.filter(method => method.id !== selectedMethod.id));
    setOpenDeleteDialog(false);
    showSnackbar('Payment method removed successfully!', 'success');
  };

  const handleSetDefault = (id: string) => {
    setPaymentMethods(paymentMethods.map(method => ({
      ...method,
      isDefault: method.id === id,
    })));
    showSnackbar('Default payment method updated!', 'success');
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const renderPaymentMethodIcon = (type: string) => {
    switch (type) {
      case 'card':
        return <CreditCardIcon />;
      case 'bank':
        return <BankIcon />;
      case 'upi':
        return <PaymentIcon />;
      default:
        return <PaymentIcon />;
    }
  };

  const renderPaymentMethodDetails = (method: PaymentMethod) => {
    switch (method.type) {
      case 'card':
        return `•••• •••• •••• ${method.last4} (Expires ${method.expiryDate})`;
      case 'bank':
        return `${method.bankName} •••• ${method.last4}`;
      case 'upi':
        return method.upiId;
      default:
        return '';
    }
  };

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h6" gutterBottom>
          Payment Methods
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Manage your payment methods for deposits and withdrawals
        </Typography>
        
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenAddDialog(true)}
          sx={{ mb: 3 }}
        >
          Add Payment Method
        </Button>

        {paymentMethods.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
            <InfoIcon color="action" sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="body1" gutterBottom>
              No payment methods added yet
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Add a payment method to get started with deposits and withdrawals
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Payment Method</TableCell>
                  <TableCell>Details</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paymentMethods.map((method) => (
                  <TableRow key={method.id}>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={2}>
                        {renderPaymentMethodIcon(method.type)}
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {method.type === 'card' ? 'Credit/Debit Card' : 
                             method.type === 'bank' ? 'Bank Account' : 'UPI ID'}
                            {method.isDefault && (
                              <Typography 
                                component="span" 
                                variant="caption" 
                                color="primary"
                                sx={{ ml: 1, display: 'inline-flex', alignItems: 'center' }}
                              >
                                <CheckCircleIcon fontSize="small" sx={{ mr: 0.5 }} />
                                Default
                              </Typography>
                            )}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {renderPaymentMethodDetails(method)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      {!method.isDefault && (
                        <>
                          <Button
                            size="small"
                            onClick={() => handleSetDefault(method.id)}
                            sx={{ mr: 1 }}
                          >
                            Set Default
                          </Button>
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedMethod(method);
                              setOpenDeleteDialog(true);
                            }}
                            color="error"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      <Divider sx={{ my: 4 }} />

      <Box>
        <Typography variant="h6" gutterBottom>
          Transaction History
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          View your recent deposits and withdrawals
        </Typography>
        
        <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
          <InfoIcon color="action" sx={{ fontSize: 40, mb: 1 }} />
          <Typography variant="body1" gutterBottom>
            No recent transactions
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your transaction history will appear here
          </Typography>
        </Paper>
      </Box>

      {/* Add Payment Method Dialog */}
      <Dialog 
        open={openAddDialog} 
        onClose={() => setOpenAddDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Payment Method</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel id="payment-type-label">Payment Type</InputLabel>
            <Select
              labelId="payment-type-label"
              value={newPaymentMethod.type}
              label="Payment Type"
              onChange={(e) => setNewPaymentMethod({
                ...newPaymentMethod,
                type: e.target.value as 'card' | 'bank' | 'upi',
              })}
            >
              <MenuItem value="card">Credit/Debit Card</MenuItem>
              <MenuItem value="bank">Bank Account</MenuItem>
              <MenuItem value="upi">UPI ID</MenuItem>
            </Select>
          </FormControl>

          {newPaymentMethod.type === 'card' && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Card Number"
                  placeholder="1234 5678 9012 3456"
                  value={newPaymentMethod.cardNumber || ''}
                  onChange={(e) => setNewPaymentMethod({
                    ...newPaymentMethod,
                    cardNumber: e.target.value.replace(/\D/g, ''),
                  })}
                  inputProps={{ maxLength: 16 }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Expiry Date"
                  placeholder="MM/YY"
                  value={newPaymentMethod.expiryDate || ''}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, '');
                    if (value.length > 2) {
                      value = value.slice(0, 2) + '/' + value.slice(2, 4);
                    }
                    setNewPaymentMethod({
                      ...newPaymentMethod,
                      expiryDate: value,
                    });
                  }}
                  inputProps={{ maxLength: 5 }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="CVV"
                  placeholder="123"
                  type="password"
                  value={newPaymentMethod.cvv || ''}
                  onChange={(e) => setNewPaymentMethod({
                    ...newPaymentMethod,
                    cvv: e.target.value.replace(/\D/g, ''),
                  })}
                  inputProps={{ maxLength: 4 }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Name on Card"
                  value={newPaymentMethod.nameOnCard || ''}
                  onChange={(e) => setNewPaymentMethod({
                    ...newPaymentMethod,
                    nameOnCard: e.target.value,
                  })}
                />
              </Grid>
            </Grid>
          )}

          {newPaymentMethod.type === 'bank' && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Bank Name"
                  value={newPaymentMethod.bankName || ''}
                  onChange={(e) => setNewPaymentMethod({
                    ...newPaymentMethod,
                    bankName: e.target.value,
                  })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Account Number"
                  value={newPaymentMethod.accountNumber || ''}
                  onChange={(e) => setNewPaymentMethod({
                    ...newPaymentMethod,
                    accountNumber: e.target.value.replace(/\D/g, ''),
                  })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="IFSC Code"
                  value={newPaymentMethod.ifscCode || ''}
                  onChange={(e) => setNewPaymentMethod({
                    ...newPaymentMethod,
                    ifscCode: e.target.value.toUpperCase(),
                  })}
                />
              </Grid>
            </Grid>
          )}

          {newPaymentMethod.type === 'upi' && (
            <TextField
              fullWidth
              label="UPI ID"
              placeholder="example@upi"
              value={newPaymentMethod.upiId || ''}
              onChange={(e) => setNewPaymentMethod({
                ...newPaymentMethod,
                upiId: e.target.value,
              })}
              sx={{ mt: 1 }}
            />
          )}

          <Alert severity="info" sx={{ mt: 2 }}>
            Your payment information is encrypted and secure. We do not store your full card details.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleAddPaymentMethod}
            variant="contained"
            disabled={
              (newPaymentMethod.type === 'card' && 
                (!newPaymentMethod.cardNumber || 
                 !newPaymentMethod.expiryDate || 
                 !newPaymentMethod.cvv || 
                 !newPaymentMethod.nameOnCard)) ||
              (newPaymentMethod.type === 'bank' && 
                (!newPaymentMethod.bankName || 
                 !newPaymentMethod.accountNumber || 
                 !newPaymentMethod.ifscCode)) ||
              (newPaymentMethod.type === 'upi' && !newPaymentMethod.upiId)
            }
          >
            Add Payment Method
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
      >
        <DialogTitle>Remove Payment Method</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to remove this payment method? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleDeletePaymentMethod} 
            color="error"
            variant="contained"
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PaymentsTab;
