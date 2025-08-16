import React, { useRef, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  useTheme,
  useMediaQuery
} from '@mui/material';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend,
  TooltipProps
} from 'recharts';
import { InvestmentRecommendation } from '../../services/api/recommendationsApi';

interface PortfolioAllocationChartProps {
  recommendations: InvestmentRecommendation[];
}

const COLORS = [
  '#0088FE', // Blue
  '#00C49F', // Teal
  '#FFBB28', // Yellow
  '#FF8042', // Orange
  '#8884D8', // Purple
  '#4CAF50', // Green
  '#F44336', // Red
  '#9C27B0', // Deep Purple
  '#FF9800', // Amber
  '#607D8B', // Blue Grey
];

const renderCustomizedLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
  index,
  name,
}: any) => {
  const RADIAN = Math.PI / 180;
  const radius = 25 + innerRadius + (outerRadius - innerRadius);
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  
  // Only show labels for larger segments to avoid clutter
  if (percent < 0.05) return null;
  
  return (
    <text
      x={x}
      y={y}
      fill="#666"
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
      style={{ fontSize: '12px' }}
    >
      {`${name}: ${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <Paper 
        elevation={3} 
        sx={{ 
          p: 1.5, 
          backgroundColor: 'background.paper',
          border: '1px solid #e0e0e0',
          borderRadius: 1,
        }}
      >
        <Typography variant="subtitle2" color="textPrimary" gutterBottom>
          {data.name}
        </Typography>
        <Box>
          <Box display="flex" justifyContent="space-between" mb={0.5}>
            <Typography variant="caption" color="textSecondary">Allocation:</Typography>
            <Typography variant="caption" fontWeight="medium">
              {data.allocation}%
            </Typography>
          </Box>
          <Box display="flex" justifyContent="space-between" mb={0.5}>
            <Typography variant="caption" color="textSecondary">Risk Level:</Typography>
            <Typography 
              variant="caption" 
              fontWeight="medium"
              sx={{
                color: 
                  data.riskLevel === 'high' ? 'error.main' : 
                  data.riskLevel === 'medium' ? 'warning.main' : 'success.main'
              }}
            >
              {data.riskLevel.charAt(0).toUpperCase() + data.riskLevel.slice(1)}
            </Typography>
          </Box>
          {data.expectedReturn && (
            <Box display="flex" justifyContent="space-between" mb={0.5}>
              <Typography variant="caption" color="textSecondary">Expected Return:</Typography>
              <Typography variant="caption" fontWeight="medium">
                {data.expectedReturn.toFixed(1)}%
              </Typography>
            </Box>
          )}
          {data.expenseRatio !== undefined && (
            <Box display="flex" justifyContent="space-between">
              <Typography variant="caption" color="textSecondary">Expense Ratio:</Typography>
              <Typography variant="caption" fontWeight="medium">
                {data.expenseRatio}%
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>
    );
  }
  return null;
};

export const PortfolioAllocationChart: React.FC<PortfolioAllocationChartProps> = ({
  recommendations,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [chartSize, setChartSize] = React.useState({ width: 0, height: 0 });
  
  // Update chart size when container resizes
  useEffect(() => {
    const updateSize = () => {
      if (chartContainerRef.current) {
        const width = chartContainerRef.current.offsetWidth;
        const height = Math.min(width * 0.75, 400); // Maintain aspect ratio, max height 400px
        setChartSize({ width, height });
      }
    };
    
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);
  
  if (!recommendations || recommendations.length === 0) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight={300}
        p={3}
        textAlign="center"
      >
        <Typography variant="body1" color="text.secondary">
          No portfolio allocation data available. Complete your profile to get personalized recommendations.
        </Typography>
      </Box>
    );
  }
  
  // Sort recommendations by allocation (descending)
  const sortedRecommendations = [...recommendations].sort((a, b) => b.allocation - a.allocation);
  
  return (
    <Box ref={chartContainerRef} width="100%" height={chartSize.height} minHeight={300}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={sortedRecommendations}
            cx="50%"
            cy="50%"
            labelLine={!isMobile}
            label={!isMobile ? renderCustomizedLabel : undefined}
            outerRadius={Math.min(chartSize.width, chartSize.height) * 0.4}
            fill="#8884d8"
            dataKey="allocation"
            nameKey="name"
            animationDuration={1000}
            animationEasing="ease-out"
            isAnimationActive={true}
          >
            {sortedRecommendations.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={COLORS[index % COLORS.length]} 
                stroke="#fff"
                strokeWidth={1}
              />
            ))}
          </Pie>
          <Tooltip 
            content={<CustomTooltip />} 
            wrapperStyle={{
              zIndex: 1000,
              backgroundColor: 'transparent',
              border: 'none',
            }}
          />
          {!isMobile && (
            <Legend 
              layout="vertical" 
              align="right" 
              verticalAlign="middle"
              formatter={(value, entry: any, index) => (
                <Box 
                  component="span" 
                  sx={{ 
                    color: theme.palette.text.primary,
                    fontSize: '0.75rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <Box 
                    component="span" 
                    sx={{
                      display: 'inline-block',
                      width: 12,
                      height: 12,
                      backgroundColor: COLORS[index % COLORS.length],
                      borderRadius: '50%',
                      mr: 1,
                      flexShrink: 0,
                    }}
                  />
                  <Box 
                    component="span" 
                    sx={{ 
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: 100,
                    }}
                    title={value as string}
                  >
                    {value}
                  </Box>
                  <Box 
                    component="span" 
                    sx={{ 
                      ml: 1, 
                      fontWeight: 'medium',
                      color: theme.palette.text.secondary,
                    }}
                  >
                    {sortedRecommendations[index].allocation}%
                  </Box>
                </Box>
              )}
            />
          )}
        </PieChart>
      </ResponsiveContainer>
      
      {isMobile && (
        <Box mt={2}>
          {sortedRecommendations.map((item, index) => (
            <Box 
              key={item.id} 
              display="flex" 
              alignItems="center" 
              mb={1}
              sx={{ 
                p: 1, 
                borderRadius: 1,
                backgroundColor: theme.palette.action.hover,
              }}
            >
              <Box 
                sx={{
                  width: 12,
                  height: 12,
                  backgroundColor: COLORS[index % COLORS.length],
                  borderRadius: '50%',
                  mr: 1.5,
                  flexShrink: 0,
                }}
              />
              <Box flexGrow={1} overflow="hidden">
                <Typography 
                  variant="body2" 
                  noWrap 
                  sx={{ 
                    fontWeight: 'medium',
                    maxWidth: '100%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {item.name}
                </Typography>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary">
                    {item.allocation}% • {item.riskLevel.charAt(0).toUpperCase() + item.riskLevel.slice(1)}
                  </Typography>
                  <Typography variant="caption" fontWeight="medium">
                    {item.expectedReturn?.toFixed(1)}% return
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};
