import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Button, Card, ScreenWrapper } from '../../components/common';
import {
  MonthlyTrendItem,
  reportService,
  SalesReportItem,
  StaffPerformanceItem,
  SummaryReport,
} from '../../services/reportService';
import { theme } from '../../theme';

const EMPTY_SUMMARY: SummaryReport = {
  totalProducts: 0,
  lowStockProducts: 0,
  totalSales: 0,
  totalRevenue: 0,
  avgOrderValue: 0,
};

export const ReportsScreen = () => {
  const isFocused = useIsFocused();
  const [summary, setSummary] = useState<SummaryReport>(EMPTY_SUMMARY);
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrendItem[]>([]);
  const [recentSales, setRecentSales] = useState<SalesReportItem[]>([]);
  const [staffPerformance, setStaffPerformance] = useState<StaffPerformanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const loadReports = async () => {
    try {
      setLoading(true);
      const [summaryResponse, trends, salesResponse, staffResponse] = await Promise.all([
        reportService.getSummary(),
        reportService.getMonthlyTrends(6),
        reportService.getSalesReport(),
        reportService.getSalesByStaff(),
      ]);

      setSummary(summaryResponse.data);
      setMonthlyTrends(trends);
      setRecentSales(reportService.mapSalesRecords(salesResponse.data).slice(0, 6));
      setStaffPerformance(reportService.mapSalesByStaff(staffResponse.data).slice(0, 4));
    } catch (error: any) {
      Alert.alert('Report Error', error?.message || 'Could not load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadReports();
    }
  }, [isFocused]);

  const maxRevenue = useMemo(
    () => Math.max(...monthlyTrends.map((trend) => trend.revenue), 1),
    [monthlyTrends]
  );

  const maxOrders = useMemo(
    () => Math.max(...monthlyTrends.map((trend) => trend.orders), 1),
    [monthlyTrends]
  );

  const topPerformerRevenue = useMemo(
    () => Math.max(...staffPerformance.map((staff) => staff.totalRevenue), 1),
    [staffPerformance]
  );

  const revenueShare = useMemo(() => {
    if (summary.totalRevenue <= 0) {
      return 0;
    }

    const topRevenue = staffPerformance[0]?.totalRevenue || 0;
    return Math.min((topRevenue / summary.totalRevenue) * 100, 100);
  }, [staffPerformance, summary.totalRevenue]);

  const revenueChange = useMemo(() => {
    if (monthlyTrends.length < 2) {
      return null;
    }

    const current = monthlyTrends[monthlyTrends.length - 1]?.revenue || 0;
    const previous = monthlyTrends[monthlyTrends.length - 2]?.revenue || 0;

    if (previous <= 0) {
      return current > 0 ? 100 : 0;
    }

    return ((current - previous) / previous) * 100;
  }, [monthlyTrends]);

  const orderChange = useMemo(() => {
    if (monthlyTrends.length < 2) {
      return null;
    }

    const current = monthlyTrends[monthlyTrends.length - 1]?.orders || 0;
    const previous = monthlyTrends[monthlyTrends.length - 2]?.orders || 0;

    if (previous <= 0) {
      return current > 0 ? 100 : 0;
    }

    return ((current - previous) / previous) * 100;
  }, [monthlyTrends]);

  const bestMonth = useMemo(() => {
    if (monthlyTrends.length === 0) {
      return null;
    }

    return monthlyTrends.reduce((best, current) => (current.revenue > best.revenue ? current : best), monthlyTrends[0]);
  }, [monthlyTrends]);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const csv = reportService.toMonthlyCsv(monthlyTrends);
      await Share.share({
        title: 'Monthly Sales Report',
        message: `Monthly Sales Report\n\n${csv}`,
      });
    } catch (error: any) {
      Alert.alert('Download Failed', error?.message || 'Could not export the monthly report');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.title}>Reports</Text>
          <Text style={styles.subtitle}>Monthly oversight, sales performance, and export-ready summaries.</Text>
        </View>
        <Button title="Download" onPress={handleDownload} loading={downloading} style={styles.downloadButton} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.metricsGrid}>
          <Card style={styles.metricCard}>
            <Text style={styles.metricLabel}>Revenue</Text>
            <Text style={styles.metricValue}>Rs {summary.totalRevenue.toLocaleString()}</Text>
          </Card>
          <Card style={[styles.metricCard, styles.metricCardHighlight]}>
            <Text style={[styles.metricLabel, styles.metricLabelHighlight]}>Orders</Text>
            <Text style={[styles.metricValue, styles.metricValueHighlight]}>{summary.totalSales}</Text>
          </Card>
          <Card style={styles.metricCard}>
            <Text style={styles.metricLabel}>Avg Order</Text>
            <Text style={styles.metricValue}>Rs {Math.round(summary.avgOrderValue).toLocaleString()}</Text>
          </Card>
          <Card style={styles.metricCard}>
            <Text style={styles.metricLabel}>Low Stock</Text>
            <Text style={[styles.metricValue, { color: theme.colors.error }]}>{summary.lowStockProducts}</Text>
          </Card>
        </View>

        <Card>
          <Text style={styles.sectionTitle}>Sales Overview</Text>
          <Text style={styles.helperText}>Last 6 months revenue and order flow.</Text>
          {loading ? <Text style={styles.placeholderText}>Loading monthly insights...</Text> : null}
          {!loading ? (
            <>
              <View style={styles.chartSummaryRow}>
                <View style={styles.chartSummaryItem}>
                  <Text style={styles.chartSummaryLabel}>Revenue vs last month</Text>
                  <Text
                    style={[
                      styles.chartSummaryValue,
                      revenueChange !== null && revenueChange < 0 ? styles.chartSummaryNegative : styles.chartSummaryPositive,
                    ]}
                  >
                    {revenueChange === null ? '--' : `${revenueChange >= 0 ? '+' : ''}${Math.round(revenueChange)}%`}
                  </Text>
                </View>
                <View style={styles.chartSummaryItem}>
                  <Text style={styles.chartSummaryLabel}>Orders vs last month</Text>
                  <Text
                    style={[
                      styles.chartSummaryValue,
                      orderChange !== null && orderChange < 0 ? styles.chartSummaryNegative : styles.chartSummaryPositive,
                    ]}
                  >
                    {orderChange === null ? '--' : `${orderChange >= 0 ? '+' : ''}${Math.round(orderChange)}%`}
                  </Text>
                </View>
              </View>

              <View style={styles.monthlyChart}>
                {monthlyTrends.map((trend) => (
                  <View key={trend.monthKey} style={styles.monthColumn}>
                    <View style={styles.monthBars}>
                      <View
                        style={[
                          styles.ordersBar,
                          {
                            height: Math.max((trend.orders / maxOrders) * 88, trend.orders > 0 ? 14 : 0),
                          },
                        ]}
                      />
                      <View
                        style={[
                          styles.revenueBar,
                          {
                            height: Math.max((trend.revenue / maxRevenue) * 132, trend.revenue > 0 ? 18 : 0),
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.monthLabel}>{trend.label.slice(0, 3)}</Text>
                    <Text style={styles.monthValue}>Rs {Math.round(trend.revenue).toLocaleString()}</Text>
                  </View>
                ))}
              </View>

              {monthlyTrends.map((trend) => (
                <View key={`${trend.monthKey}-detail`} style={styles.trendRow}>
                  <View style={styles.trendLabelWrap}>
                    <Text style={styles.trendLabel}>{trend.label}</Text>
                    <Text style={styles.trendMeta}>{trend.orders} orders</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.max((trend.revenue / maxRevenue) * 100, trend.revenue > 0 ? 12 : 0)}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.trendValue}>Rs {Math.round(trend.revenue).toLocaleString()}</Text>
                </View>
              ))}
            </>
          ) : null}
        </Card>

        <Card style={styles.analysisCard}>
          <Text style={styles.sectionTitle}>Revenue Analysis</Text>
          <Text style={styles.helperText}>See where revenue is strongest and who is driving it.</Text>
          {loading ? <Text style={styles.placeholderText}>Loading revenue analysis...</Text> : null}
          {!loading ? (
            <>
              <View style={styles.analysisHighlights}>
                <View style={styles.analysisMetric}>
                  <Text style={styles.analysisMetricLabel}>Best month</Text>
                  <Text style={styles.analysisMetricValue}>{bestMonth?.label || '--'}</Text>
                  <Text style={styles.analysisMetricMeta}>
                    {bestMonth ? `Rs ${Math.round(bestMonth.revenue).toLocaleString()}` : 'No revenue yet'}
                  </Text>
                </View>
                <View style={styles.analysisMetric}>
                  <Text style={styles.analysisMetricLabel}>Avg order value</Text>
                  <Text style={styles.analysisMetricValue}>Rs {Math.round(summary.avgOrderValue).toLocaleString()}</Text>
                  <Text style={styles.analysisMetricMeta}>Across {summary.totalSales} completed sales</Text>
                </View>
              </View>

              <View style={styles.donutCard}>
                <View style={styles.donutOuter}>
                  <View style={[styles.donutSlice, { width: `${Math.max(revenueShare, 8)}%` }]} />
                  <View style={styles.donutInner}>
                    <Text style={styles.donutValue}>Rs {Math.round(summary.totalRevenue).toLocaleString()}</Text>
                    <Text style={styles.donutLabel}>Total revenue</Text>
                  </View>
                </View>
                <View style={styles.legendRow}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: theme.colors.secondary }]} />
                    <Text style={styles.legendText}>Revenue captured</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#D8E2ED' }]} />
                    <Text style={styles.legendText}>Remaining ring</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.subsectionTitle}>Top staff revenue</Text>
              {staffPerformance.length === 0 ? (
                <Text style={styles.placeholderText}>No staff sales data available.</Text>
              ) : (
                staffPerformance.map((staff) => (
                  <View key={staff.id} style={styles.staffRow}>
                    <View style={styles.staffTextWrap}>
                      <Text style={styles.staffName}>{staff.name}</Text>
                      <Text style={styles.staffMeta}>
                        {staff.totalSales} sales • Avg Rs {Math.round(staff.avgOrderValue).toLocaleString()}
                      </Text>
                    </View>
                    <View style={styles.staffBarWrap}>
                      <View style={styles.staffBarTrack}>
                        <View
                          style={[
                            styles.staffBarFill,
                            {
                              width: `${Math.max((staff.totalRevenue / topPerformerRevenue) * 100, staff.totalRevenue > 0 ? 10 : 0)}%`,
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.staffRevenue}>Rs {Math.round(staff.totalRevenue).toLocaleString()}</Text>
                    </View>
                  </View>
                ))
              )}
            </>
          ) : null}
        </Card>

        <Card style={styles.insightCard}>
          <Text style={styles.sectionTitle}>Oversight</Text>
          <Text style={styles.insightText}>
            {summary.lowStockProducts > 0
              ? `${summary.lowStockProducts} products need inventory attention.`
              : 'Inventory is healthy right now.'}
          </Text>
          <Text style={styles.insightText}>
            {monthlyTrends.length > 1 && monthlyTrends[monthlyTrends.length - 1].revenue >= monthlyTrends[monthlyTrends.length - 2].revenue
              ? 'Revenue is holding or improving compared with the previous month.'
              : 'Revenue dipped compared with the previous month, so this month deserves a closer look.'}
          </Text>
        </Card>

        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {loading ? (
          <Card>
            <Text style={styles.placeholderText}>Loading transactions...</Text>
          </Card>
        ) : (
          recentSales.map((sale) => (
            <Card key={sale.id} style={styles.historyCard}>
              <View style={styles.historyTextWrap}>
                <Text style={styles.historyTitle}>{sale.saleNumber || sale.id}</Text>
                <Text style={styles.historyMeta}>
                  {new Date(sale.createdAt).toLocaleDateString()} • {sale.staffName}
                </Text>
              </View>
              <Text style={styles.historyAmount}>Rs {sale.total.toLocaleString()}</Text>
            </Card>
          ))
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.m,
  },
  headerTextWrap: {
    flex: 1,
    paddingRight: theme.spacing.s,
  },
  title: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  subtitle: {
    marginTop: theme.spacing.xs,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  downloadButton: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48%',
    marginBottom: theme.spacing.m,
  },
  metricCardHighlight: {
    backgroundColor: theme.colors.primary,
  },
  metricLabel: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 6,
  },
  metricLabelHighlight: {
    color: `${theme.colors.white}CC`,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  metricValueHighlight: {
    color: theme.colors.white,
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.s,
  },
  helperText: {
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.m,
  },
  chartSummaryRow: {
    flexDirection: 'row',
    gap: theme.spacing.s,
    marginBottom: theme.spacing.m,
  },
  chartSummaryItem: {
    flex: 1,
    backgroundColor: '#F3F7FB',
    borderRadius: theme.borderRadius.m,
    padding: theme.spacing.m,
  },
  chartSummaryLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginBottom: 6,
  },
  chartSummaryValue: {
    fontSize: 22,
    fontWeight: '700',
  },
  chartSummaryPositive: {
    color: theme.colors.success,
  },
  chartSummaryNegative: {
    color: theme.colors.error,
  },
  monthlyChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.l,
    paddingTop: theme.spacing.s,
  },
  monthColumn: {
    flex: 1,
    alignItems: 'center',
  },
  monthBars: {
    height: 136,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexDirection: 'row',
  },
  ordersBar: {
    width: 10,
    borderRadius: 999,
    backgroundColor: '#9DB4CC',
    marginRight: 6,
  },
  revenueBar: {
    width: 16,
    borderRadius: 999,
    backgroundColor: theme.colors.secondary,
  },
  monthLabel: {
    marginTop: theme.spacing.s,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  monthValue: {
    marginTop: 4,
    fontSize: 10,
    color: theme.colors.textSecondary,
  },
  placeholderText: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
    paddingVertical: theme.spacing.m,
  },
  trendRow: {
    marginBottom: theme.spacing.m,
  },
  trendLabelWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  trendLabel: {
    fontWeight: '600',
    color: theme.colors.text,
  },
  trendMeta: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  barTrack: {
    height: 10,
    backgroundColor: '#E7EDF4',
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: theme.colors.secondary,
    borderRadius: 999,
  },
  trendValue: {
    marginTop: 6,
    textAlign: 'right',
    color: theme.colors.primary,
    fontWeight: '600',
  },
  analysisCard: {
    backgroundColor: '#FCF8F1',
  },
  analysisHighlights: {
    flexDirection: 'row',
    gap: theme.spacing.s,
    marginBottom: theme.spacing.m,
  },
  analysisMetric: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.m,
    padding: theme.spacing.m,
  },
  analysisMetricLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginBottom: 6,
  },
  analysisMetricValue: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: 18,
  },
  analysisMetricMeta: {
    marginTop: 6,
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  donutCard: {
    alignItems: 'center',
    marginBottom: theme.spacing.l,
  },
  donutOuter: {
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: '#D8E2ED',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: theme.spacing.m,
  },
  donutSlice: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: theme.colors.secondary,
  },
  donutInner: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.m,
  },
  donutValue: {
    color: theme.colors.primary,
    fontWeight: '700',
    textAlign: 'center',
  },
  donutLabel: {
    marginTop: 6,
    color: theme.colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
  },
  legendRow: {
    flexDirection: 'row',
    gap: theme.spacing.m,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  legendText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.s,
  },
  staffRow: {
    marginBottom: theme.spacing.m,
  },
  staffTextWrap: {
    marginBottom: 6,
  },
  staffName: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  staffMeta: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  staffBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  staffBarTrack: {
    flex: 1,
    height: 12,
    backgroundColor: '#E7EDF4',
    borderRadius: 999,
    overflow: 'hidden',
  },
  staffBarFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 999,
  },
  staffRevenue: {
    marginLeft: theme.spacing.s,
    minWidth: 92,
    textAlign: 'right',
    color: theme.colors.primary,
    fontWeight: '600',
    fontSize: 12,
  },
  insightCard: {
    backgroundColor: '#F7FAFD',
  },
  insightText: {
    color: theme.colors.textSecondary,
    lineHeight: 21,
    marginBottom: theme.spacing.s,
  },
  historyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyTextWrap: {
    flex: 1,
    paddingRight: theme.spacing.m,
  },
  historyTitle: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  historyMeta: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  historyAmount: {
    color: theme.colors.success,
    fontWeight: '700',
  },
});
