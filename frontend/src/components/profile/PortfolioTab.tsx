import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Chip,
  Button,
  useTheme,
  CircularProgress,
  LinearProgress,
  Tooltip,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  ShowChart as LineChartIcon,
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
  Receipt as StatementIcon,
  SwapHoriz as TransactIcon,
  Timeline as PerformanceIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { formatCurrency, formatPercentage } from '../../utils/formatters';

interface AssetAllocation {
  name: string;
  value: number;
  color: string;
  percentage: number;
}

interface PortfolioPerformance {
  totalValue: number;
  totalGain: number;
  totalGainPercentage: number;
  dayChange: number;
  dayChangePercentage: number;
  weekChange: number;
  weekChangePercentage: number;
  monthChange: number;
  monthChangePercentage: number;
}

interface Transaction {
  id: string;
  date: string;
  type: 'buy' | 'sell' | 'dividend' | 'deposit' | 'withdrawal';
  asset: string;
  assetType: string;
  quantity: number;
  price: number;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
}

interface PortfolioTabProps {
  portfolioData: any;
  isMobile: boolean;
  onViewAsset: (assetId: string) => void;
  onViewStatement: (assetId: string) => void;
  onTransact: (assetId: string) => void;
  onViewPerformance: (assetId: string) => void;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const PortfolioTab: React.FC<PortfolioTabProps> = ({
  portfolioData,
  isMobile,
  onViewAsset,
  onViewStatement,
  onTransact,
  onViewPerformance,
}) => {
  const theme = useTheme();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedAsset, setSelectedAsset] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [assetAllocation, setAssetAllocation] = useState<AssetAllocation[]>([]);
  const [portfolioPerformance, setPortfolioPerformance] = useState<PortfolioPerformance | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie');
  const [timeRange, setTimeRange] = useState<'1d' | '1w' | '1m' | '1y' | 'all'>('1m');

  // Simulate data loading
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - in a real app, this would come from an API
      const mockAllocation: AssetAllocation[] = [
        { name: 'Equity', value: 450000, color: COLORS[0], percentage: 45 },
        { name: 'Debt', value: 300000, color: COLORS[1], percentage: 30 },
        { name: 'Gold', value: 100000, color: COLORS[2], percentage: 10 },
        { name: 'Crypto', value: 80000, color: COLORS[3], percentage: 8 },
        { name: 'Cash', value: 70000, color: COLORS[4], percentage: 7 },
      ];
      
      const mockPerformance: PortfolioPerformance = {
        totalValue: 1000000,
        totalGain: 250000,
        totalGainPercentage: 33.33,
        dayChange: 2500,
        dayChangePercentage: 0.25,
        weekChange: 12500,
        weekChangePercentage: 1.27,
        monthChange: 45000,
        monthChangePercentage: 4.71,
      };
      
      const mockTransactions: Transaction[] = [
        {
          id: '1',
          date: '2023-06-15',
          type: 'buy',
          asset: 'Axis Bluechip Fund',
          assetType: 'Equity',
          quantity: 50,
          price: 45.25,
          amount: 2262.50,
          status: 'completed',
        },
        {
          id: '2',
          date: '2023-06-10',
          type: 'dividend',
          asset: 'SBI Small Cap',
          assetType: 'Equity',
          quantity: 100,
          price: 12.50,
          amount: 1250.00,
          status: 'completed',
        },
        {
          id: '3',
          date: '2023-06-05',
          type: 'sell',
          asset: 'HDFC Gold ETF',
          assetType: 'Gold',
          quantity: 5,
          price: 4850.75,
          amount: 24253.75,
          status: 'completed',
        },
        {
          id: '4',
          date: '2023-06-01',
          type: 'deposit',
          asset: 'Cash',
          assetType: 'Cash',
          quantity: 1,
          price: 50000.00,
          amount: 50000.00,
          status: 'completed',
        },
        {
          id: '5',
          date: '2023-05-28',
          type: 'buy',
          asset: 'ICICI Prudential Bond Fund',
          assetType: 'Debt',
          quantity: 1000,
          price: 25.30,
          amount: 25300.00,
          status: 'completed',
        },
      ];
      
      setAssetAllocation(mockAllocation);
      setPortfolioPerformance(mockPerformance);
      setRecentTransactions(mockTransactions);
      setIsLoading(false);
    };
    
    fetchData();
  }, [timeRange]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, transaction: Transaction) => {
    setAnchorEl(event.currentTarget);
    setSelectedAsset(transaction);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedAsset(null);
  };

  const handleMenuAction = (action: string) => {
    if (!selectedAsset) return;
    
    switch (action) {
      case 'view':
        onViewAsset(selectedAsset.id);
        break;
      case 'statement':
        onViewStatement(selectedAsset.id);
        break;
      case 'transact':
        onTransact(selectedAsset.id);
        break;
      case 'performance':
        onViewPerformance(selectedAsset.id);
        break;
      default:
        break;
    }
    
    handleMenuClose();
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'completed':
        return <Chip label="Completed" color="success" size="small" />;
      case 'pending':
        return <Chip label="Pending" color="warning" size="small" />;
      case 'failed':
        return <Chip label="Failed" color="error" size="small" />;
      default:
        return <Chip label={status} size="small" />;
    }
  };

  const getTypeChip = (type: string) => {
    const typeMap: Record<string, { label: string; color: 'success' | 'error' | 'info' | 'warning' }> = {
      buy: { label: 'Buy', color: 'success' },
      sell: { label: 'Sell', color: 'error' },
      dividend: { label: 'Dividend', color: 'info' },
      deposit: { label: 'Deposit', color: 'success' },
      withdrawal: { label: 'Withdrawal', color: 'error' },
    };
    
    const typeInfo = typeMap[type] || { label: type, color: 'default' };
    return <Chip label={typeInfo.label} color={typeInfo.color} size="small" variant="outlined" />;
  };

  const renderPieChart = () => (
    <Box sx={{ width: '100%', height: 300, position: 'relative' }}>
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <CircularProgress />
        </Box>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={assetAllocation}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              label={({ name, percentage }) => `${name} ${percentage}%`}
            >
              {assetAllocation.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <RechartsTooltip
              formatter={(value: number, name: string, props: any) => [
                `${name}: ${formatCurrency(value)} (${props.payload.percentage}%)`,
                '',
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Box>
  );

  const renderPerformanceMetrics = () => {
    if (!portfolioPerformance) return null;
    
    const metrics = [
      { label: 'Total Value', value: formatCurrency(portfolioPerformance.totalValue) },
      { 
        label: 'Total Gain/Loss', 
        value: `${formatCurrency(portfolioPerformance.totalGain)} (${portfolioPerformance.totalGainPercentage}%)`,
        isPositive: portfolioPerformance.totalGain >= 0,
      },
      { 
        label: '1D Change', 
        value: `${portfolioPerformance.dayChange >= 0 ? '+' : ''}${formatCurrency(portfolioPerformance.dayChange)} (${portfolioPerformance.dayChangePercentage}%)`,
        isPositive: portfolioPerformance.dayChange >= 0,
      },
      { 
        label: '1W Change', 
        value: `${portfolioPerformance.weekChange >= 0 ? '+' : ''}${formatCurrency(portfolioPerformance.weekChange)} (${portfolioPerformance.weekChangePercentage}%)`,
        isPositive: portfolioPerformance.weekChange >= 0,
      },
      { 
        label: '1M Change', 
        value: `${portfolioPerformance.monthChange >= 0 ? '+' : ''}${formatCurrency(portfolioPerformance.monthChange)} (${portfolioPerformance.monthChangePercentage}%)`,
        isPositive: portfolioPerformance.monthChange >= 0,
      },
    ];
    
    return (
      <Grid container spacing={2}>
        {metrics.map((metric, index) => (
          <Grid item xs={6} sm={4} md={3} key={index}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {metric.label}
                </Typography>
                <Typography 
                  variant="h6" 
                  color={metric.isPositive !== undefined ? 
                    (metric.isPositive ? 'success.main' : 'error.main') : 'text.primary'}
                >
                  {metric.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  };

  const renderAssetAllocationTable = () => (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Asset Class</TableCell>
            <TableCell align="right">Value</TableCell>
            <TableCell align="right">Allocation</TableCell>
            <TableCell> </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                <CircularProgress size={24} />
              </TableCell>
            </TableRow>
          ) : (
            assetAllocation.map((asset, index) => (
              <TableRow key={index} hover>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <Box 
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        bgcolor: asset.color,
                        mr: 1,
                      }}
                    />
                    {asset.name}
                  </Box>
                </TableCell>
                <TableCell align="right">{formatCurrency(asset.value)}</TableCell>
                <TableCell align="right">
                  <Box display="flex" alignItems="center" justifyContent="flex-end">
                    <Typography variant="body2" sx={{ minWidth: 40, textAlign: 'right' }}>
                      {asset.percentage}%
                    </Typography>
                    <Box sx={{ width: 60, ml: 1 }}>
                      <LinearProgress 
                        variant="determinate" 
                        value={asset.percentage} 
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: theme.palette.grey[200],
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: asset.color,
                            borderRadius: 4,
                          },
                        }}
                      />
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip 
                    label={asset.percentage > 20 ? 'Overweight' : asset.percentage < 10 ? 'Underweight' : 'Balanced'}
                    size="small"
                    color={asset.percentage > 20 ? 'success' : asset.percentage < 10 ? 'warning' : 'info'}
                    variant="outlined"
                  />
                </TableCell>
              </TableRow>
            ))
          )}
          {!isLoading && (
            <TableRow sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
              <TableCell><strong>Total</strong></TableCell>
              <TableCell align="right">
                <strong>
                  {formatCurrency(assetAllocation.reduce((sum, asset) => sum + asset.value, 0))}
                </strong>
              </TableCell>
              <TableCell align="right">
                <strong>100%</strong>
              </TableCell>
              <TableCell></TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderTransactionsTable = () => (
    <>
      <TableContainer component={Paper} variant="outlined">
        <Table size={isMobile ? 'small' : 'medium'}>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Asset</TableCell>
              <TableCell align="right">Quantity</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell align="right">Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : recentTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                  <Typography color="text.secondary">
                    No transactions found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              recentTransactions
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((transaction) => (
                  <TableRow key={transaction.id} hover>
                    <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                    <TableCell>{getTypeChip(transaction.type)}</TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">{transaction.asset}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {transaction.assetType}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      {transaction.quantity.toLocaleString()}
                    </TableCell>
                    <TableCell align="right">
                      {formatCurrency(transaction.price)}
                    </TableCell>
                    <TableCell align="right">
                      <Typography 
                        fontWeight="medium"
                        color={transaction.type === 'buy' || transaction.type === 'deposit' ? 'success.main' : 'error.main'}
                      >
                        {transaction.type === 'buy' || transaction.type === 'deposit' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>{getStatusChip(transaction.status)}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, transaction)}
                        aria-label="transaction actions"
                      >
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      
      {!isLoading && recentTransactions.length > 0 && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={recentTransactions.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{ borderTop: '1px solid', borderColor: 'divider' }}
        />
      )}
      
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => handleMenuAction('view')}>
          <ListItemIcon>
            <VisibilityIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>View Details</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleMenuAction('statement')}>
          <ListItemIcon>
            <StatementIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>View Statement</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleMenuAction('transact')}>
          <ListItemIcon>
            <TransactIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>New Transaction</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleMenuAction('performance')}>
          <ListItemIcon>
            <PerformanceIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>View Performance</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h6" gutterBottom>
            Investment Portfolio
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Overview of your investments and recent transactions
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Button
            variant={chartType === 'pie' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => setChartType('pie')}
            startIcon={<PieChartIcon />}
          >
            Pie
          </Button>
          <Button
            variant={chartType === 'bar' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => setChartType('bar')}
            startIcon={<BarChartIcon />}
            disabled
          >
            Bar
          </Button>
        </Box>
      </Box>
      
      <Divider sx={{ mb: 3 }} />
      
      {/* Performance Metrics */}
      <Box mb={4}>
        {renderPerformanceMetrics()}
      </Box>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="subtitle1">Asset Allocation</Typography>
                <Box display="flex" alignItems="center">
                  <Tooltip title="View as bar chart">
                    <IconButton 
                      size="small" 
                      onClick={() => setChartType(chartType === 'pie' ? 'bar' : 'pie')}
                      color={chartType === 'pie' ? 'primary' : 'default'}
                    >
                      {chartType === 'pie' ? <BarChartIcon /> : <PieChartIcon />}
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="More options">
                    <IconButton size="small">
                      <MoreVertIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              
              <Divider sx={{ mb: 2 }} />
              
              {chartType === 'pie' ? renderPieChart() : (
                <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography color="text.secondary">Bar chart view coming soon</Typography>
                </Box>
              )}
              
              <Box mt={2}>
                {renderAssetAllocationTable()}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={7}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="subtitle1">Recent Transactions</Typography>
                <Box>
                  <Button 
                    size="small" 
                    variant="outlined" 
                    startIcon={<SwapHorizIcon />}
                    onClick={() => handleMenuAction('transact')}
                  >
                    New Transaction
                  </Button>
                </Box>
              </Box>
              
              <Divider sx={{ mb: 2 }} />
              
              <Box mb={2}>
                <ButtonGroup size="small" variant="outlined" fullWidth>
                  {[
                    { value: '1d', label: '1D' },
                    { value: '1w', label: '1W' },
                    { value: '1m', label: '1M' },
                    { value: '1y', label: '1Y' },
                    { value: 'all', label: 'All' },
                  ].map((range) => (
                    <Button
                      key={range.value}
                      variant={timeRange === range.value ? 'contained' : 'outlined'}
                      onClick={() => setTimeRange(range.value as any)}
                    >
                      {range.label}
                    </Button>
                  ))}
                </ButtonGroup>
              </Box>
              
              {renderTransactionsTable()}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      <Box mt={3}>
        <Card variant="outlined">
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography variant="subtitle1" gutterBottom>
                  Portfolio Performance
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Track your investment performance over time
                </Typography>
              </Box>
              <Box>
                <ButtonGroup size="small" variant="outlined">
                  <Button>1M</Button>
                  <Button>3M</Button>
                  <Button>1Y</Button>
                  <Button>All</Button>
                </ButtonGroup>
              </Box>
            </Box>
            
            <Divider sx={{ mb: 3 }} />
            
            <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box textAlign="center">
                <LineChartIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                <Typography color="text.secondary">
                  Portfolio performance chart coming soon
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                  This will show your portfolio's value over time compared to benchmarks
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default PortfolioTab;
