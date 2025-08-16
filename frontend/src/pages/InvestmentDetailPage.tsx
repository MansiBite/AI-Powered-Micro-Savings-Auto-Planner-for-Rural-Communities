import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Button,
  Grid,
  Avatar,
  Chip,
  IconButton,
  Tabs,
  Tab,
  useMediaQuery,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TableContainer,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  Timeline as TimelineIcon,
  ShowChart as ShowChartIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AttachMoney as MoneyIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  TableChart as TableChartIcon,
  CalendarToday as CalendarIcon,
  AccountBalance as AccountBalanceIcon,
  Info as InfoIcon,
  Add as AddIcon,
  Search as SearchIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  SwapVert as SwapVertIcon,
} from '@mui/icons-material';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip as ChartTooltip, Legend } from 'chart.js';
import { useGetInvestmentQuery, useDeleteInvestmentMutation } from '../services/api';
import { Investment, InvestmentType, TransactionType } from '../types';
import { formatCurrency, formatPercentage, formatDate } from '../utils/formatters';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  ChartTooltip,
  Legend
);

// Mock data for the charts
const generateMockPerformanceData = (months: number = 12) => {
  const labels = [];
  const data = [];
  const today = new Date();
  
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setMonth(date.getMonth() - i);
    labels.push(date.toLocaleString('default', { month: 'short' }) + ' ' + date.getFullYear().toString().slice(-2));
    
    // Generate some realistic looking data
    const baseValue = 1000 + Math.random() * 500;
    const trend = 1 + (i * 0.05);
    const noise = 0.9 + Math.random() * 0.2;
    data.push(Math.round(baseValue * trend * noise));
  }
  
  return { labels, data };
};

// Tab panel component
function TabPanel(props: any) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`investment-tabpanel-${index}`}
      aria-labelledby={`investment-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

// Tab props
function a11yProps(index: number) {
  return {
    id: `investment-tab-${index}`,
    'aria-controls': `investment-tabpanel-${index}`,
  };
}

const InvestmentDetailPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // State for the active tab
  const [activeTab, setActiveTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // Fetch investment data
  const { data: investment, isLoading, error } = useGetInvestmentQuery(id!);
  const [deleteInvestment, { isLoading: isDeleting }] = useDeleteInvestmentMutation();
  
  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };
  
  // Handle menu
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  // Handle delete investment
  const handleDeleteClick = () => {
    setAnchorEl(null);
    setDeleteDialogOpen(true);
  };
  
  const handleDeleteConfirm = async () => {
    try {
      await deleteInvestment(id!).unwrap();
      setDeleteDialogOpen(false);
      navigate('/investments');
    } catch (err) {
      console.error('Failed to delete investment:', err);
    }
  };
  
  // Handle edit investment
  const handleEditClick = () => {
    setAnchorEl(null);
    navigate(`/investments/${id}/edit`);
  };
  
  // Calculate return on investment
  const calculateReturn = (inv: Investment) => {
    return ((inv.current_value - inv.amount_invested) / inv.amount_invested) * 100;
  };
  
  // Get investment type icon
  const getInvestmentTypeIcon = (type: InvestmentType) => {
    switch (type) {
      case InvestmentType.MUTUAL_FUND:
        return <ShowChartIcon />;
      case InvestmentType.STOCK:
        return <TrendingUpIcon />;
      case InvestmentType.FIXED_DEPOSIT:
      case InvestmentType.PPF:
      case InvestmentType.NPS:
        return <AccountBalanceIcon />;
      case InvestmentType.CRYPTO:
        return <AccountBalanceIcon />; // Using same icon for simplicity
      default:
        return <MoneyIcon />;
    }
  };
  
  // Get investment type label
  const getInvestmentTypeLabel = (type: InvestmentType) => {
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };
  
  // Mock transaction data
  const mockTransactions = [
    { id: '1', date: '2023-10-15', type: TransactionType.BUY, units: 10, price: 98.5, amount: 985, fees: 9.85 },
    { id: '2', date: '2023-09-28', type: TransactionType.DIVIDEND, units: 10, price: 2.5, amount: 25, fees: 0 },
    { id: '3', date: '2023-07-10', type: TransactionType.BUY, units: 5, price: 95.2, amount: 476, fees: 4.76 },
  ];
  
  // Generate chart data
  const performanceData = generateMockPerformanceData();
  const chartData = {
    labels: performanceData.labels,
    datasets: [
      {
        label: 'Portfolio Value',
        data: performanceData.data,
        borderColor: theme.palette.primary.main,
        backgroundColor: `${theme.palette.primary.main}20`,
        tension: 0.4,
        fill: true,
      },
    ],
  };
  
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme.palette.background.paper,
        titleColor: theme.palette.text.primary,
        bodyColor: theme.palette.text.secondary,
        borderColor: theme.palette.divider,
        borderWidth: 1,
        padding: 12,
        boxShadow: theme.shadows[3],
        callbacks: {
          label: (context: any) => `$${context.raw.toLocaleString()}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: theme.palette.text.secondary } },
      y: { 
        grid: { color: theme.palette.divider }, 
        ticks: { 
          color: theme.palette.text.secondary,
          callback: (value: any) => `$${value.toLocaleString()}`,
        },
      },
    },
  };
  
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }
  
  if (error || !investment) {
    return (
      <Box textAlign="center" py={10}>
        <InfoIcon color="error" sx={{ fontSize: 48, mb: 2 }} />
        <Typography variant="h5" gutterBottom>Investment not found</Typography>
        <Typography color="text.secondary" paragraph>
          The investment you're looking for doesn't exist or you don't have permission to view it.
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          onClick={() => navigate('/investments')}
          startIcon={<ArrowBackIcon />}
        >
          Back to Investments
        </Button>
      </Box>
    );
  }
  
  const roi = calculateReturn(investment);
  const isPositiveReturn = roi >= 0;
  
  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3} flexWrap="wrap" gap={2}>
        <Box display="flex" alignItems="center">
          <IconButton onClick={() => navigate('/investments')} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Box display="flex" alignItems="center" flexWrap="wrap">
              <Typography variant="h4" component="h1" mr={2}>{investment.name}</Typography>
              <Chip 
                label={getInvestmentTypeLabel(investment.investment_type)}
                size="small"
                variant="outlined"
                sx={{ height: 24, fontSize: '0.7rem' }}
              />
            </Box>
            <Typography variant="body1" color="text.secondary">
              {investment.code} • {investment.investment_type}
            </Typography>
          </Box>
        </Box>
        
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={() => navigate(`/investments/${investment.id}/edit`)}
          >
            Edit
          </Button>
          <IconButton onClick={handleMenuOpen}>
            <MoreVertIcon />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
          >
            <MenuItem onClick={handleEditClick}>
              <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
              <ListItemText>Edit Investment</ListItemText>
            </MenuItem>
            <MenuItem onClick={handleDeleteClick}>
              <ListItemIcon><DeleteIcon color="error" fontSize="small" /></ListItemIcon>
              <ListItemText primaryTypographyProps={{ color: 'error' }}>Delete Investment</ListItemText>
            </MenuItem>
          </Menu>
        </Box>
      </Box>
      
      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2" gutterBottom>Current Value</Typography>
              <Box display="flex" alignItems="center" mb={1}>
                <Typography variant="h4" fontWeight="bold" mr={2}>
                  {formatCurrency(investment.current_value)}
                </Typography>
                <Chip 
                  label={formatPercentage(roi)}
                  size="small"
                  color={isPositiveReturn ? 'success' : 'error'}
                  icon={isPositiveReturn ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  sx={{ height: 24, fontSize: '0.8rem' }}
                />
              </Box>
              <Typography variant="body2" color="text.secondary">
                {investment.units} units • {formatCurrency(investment.current_value / investment.units)} per unit
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2" gutterBottom>Amount Invested</Typography>
              <Typography variant="h5" fontWeight="bold" mb={1}>
                {formatCurrency(investment.amount_invested)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Average buy price: {formatCurrency(investment.amount_invested / investment.units)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2" gutterBottom>Returns</Typography>
              <Typography 
                variant="h5" 
                fontWeight="bold" 
                color={isPositiveReturn ? 'success.main' : 'error.main'}
                mb={1}
              >
                {formatCurrency(investment.current_value - investment.amount_invested)}
              </Typography>
              <Box display="flex" alignItems="center">
                <Box flexGrow={1}>
                  <LinearProgress 
                    variant="determinate" 
                    value={Math.min(Math.abs(roi), 100)} 
                    color={isPositiveReturn ? 'success' : 'error'}
                    sx={{ height: 6, borderRadius: 3, mb: 0.5 }}
                  />
                </Box>
                <Typography variant="caption" color="text.secondary" ml={1}>
                  {formatPercentage(Math.abs(roi))}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange} 
            aria-label="investment detail tabs"
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="Overview" icon={<TimelineIcon />} iconPosition="start" {...a11yProps(0)} />
            <Tab label="Performance" icon={<ShowChartIcon />} iconPosition="start" {...a11yProps(1)} />
            <Tab label="Transactions" icon={<TableChartIcon />} iconPosition="start" {...a11yProps(2)} />
          </Tabs>
        </Box>
        
        {/* Overview Tab */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={8}>
              <Card variant="outlined">
                <CardContent sx={{ height: 350 }}>
                  <Line data={chartData} options={chartOptions} />
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} lg={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardHeader title="Quick Stats" />
                <CardContent>
                  <List>
                    <ListItem>
                      <ListItemText 
                        primary="Current Price" 
                        secondary={formatCurrency(investment.current_value / investment.units)} 
                      />
                    </ListItem>
                    <Divider component="li" sx={{ my: 1 }} />
                    <ListItem>
                      <ListItemText 
                        primary="Purchase Date" 
                        secondary={formatDate(new Date(investment.purchase_date))} 
                      />
                    </ListItem>
                    <Divider component="li" sx={{ my: 1 }} />
                    <ListItem>
                      <ListItemText 
                        primary="Status" 
                        secondary={
                          <Chip 
                            label={investment.is_active ? 'Active' : 'Inactive'} 
                            size="small" 
                            color={investment.is_active ? 'success' : 'default'}
                          />
                        } 
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
        
        {/* Performance Tab */}
        <TabPanel value={activeTab} index={1}>
          <Card variant="outlined">
            <CardContent sx={{ height: 400 }}>
              <Line data={chartData} options={chartOptions} />
            </CardContent>
          </Card>
        </TabPanel>
        
        {/* Transactions Tab */}
        <TabPanel value={activeTab} index={2}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6">Transaction History</Typography>
            <Button 
              variant="contained" 
              startIcon={<AddIcon />}
              onClick={() => navigate(`/investments/${id}/transactions/new`)}
            >
              Add Transaction
            </Button>
          </Box>
          
          <Card variant="outlined">
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell align="right">Units</TableCell>
                    <TableCell align="right">Price</TableCell>
                    <TableCell align="right">Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockTransactions.map((txn) => (
                    <TableRow key={txn.id} hover>
                      <TableCell>{formatDate(new Date(txn.date))}</TableCell>
                      <TableCell>
                        <Chip 
                          label={txn.type}
                          size="small"
                          color={txn.type === 'BUY' ? 'primary' : 'success'}
                        />
                      </TableCell>
                      <TableCell align="right">{txn.units}</TableCell>
                      <TableCell align="right">{formatCurrency(txn.price)}</TableCell>
                      <TableCell align="right">{formatCurrency(txn.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </TabPanel>
      </Card>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        aria-labelledby="delete-dialog-title"
      >
        <DialogTitle id="delete-dialog-title">Delete Investment?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete {investment.name}? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error"
            variant="contained"
            autoFocus
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default InvestmentDetailPage;
