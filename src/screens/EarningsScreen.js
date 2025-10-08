import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { ordersAPI } from '../services/api';

export default function EarningsScreen() {
  const [stats, setStats] = useState({
    today: 0,
    week: 0,
    month: 0,
    totalOrders: 0,
    completedOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEarnings();
  }, []);

  const loadEarnings = async () => {
    try {
      const response = await ordersAPI.getAll();
      const completedOrders = response.data.filter((order) => order.status === 'delivered');

      // Calculate earnings (assuming 10% commission per order)
      const today = new Date().toDateString();
      const todayOrders = completedOrders.filter(
        (order) => new Date(order.delivered_at || order.created_at).toDateString() === today
      );
      const todayEarnings = todayOrders.reduce((sum, order) => sum + order.total * 0.1, 0);

      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekOrders = completedOrders.filter(
        (order) => new Date(order.delivered_at || order.created_at) >= weekAgo
      );
      const weekEarnings = weekOrders.reduce((sum, order) => sum + order.total * 0.1, 0);

      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      const monthOrders = completedOrders.filter(
        (order) => new Date(order.delivered_at || order.created_at) >= monthAgo
      );
      const monthEarnings = monthOrders.reduce((sum, order) => sum + order.total * 0.1, 0);

      setStats({
        today: todayEarnings,
        week: weekEarnings,
        month: monthEarnings,
        totalOrders: response.data.length,
        completedOrders: completedOrders.length,
      });

      setRecentOrders(completedOrders.slice(0, 10));
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось загрузить статистику');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Заработок</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Сегодня</Text>
          <Text style={styles.statValue}>{stats.today.toFixed(2)} ₽</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>За неделю</Text>
          <Text style={styles.statValue}>{stats.week.toFixed(2)} ₽</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>За месяц</Text>
          <Text style={styles.statValue}>{stats.month.toFixed(2)} ₽</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Статистика</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Всего заказов:</Text>
          <Text style={styles.infoValue}>{stats.totalOrders}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Выполнено:</Text>
          <Text style={styles.infoValue}>{stats.completedOrders}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Процент выполнения:</Text>
          <Text style={styles.infoValue}>
            {stats.totalOrders > 0
              ? ((stats.completedOrders / stats.totalOrders) * 100).toFixed(1)
              : 0}
            %
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Последние доставки</Text>
        {recentOrders.map((order) => (
          <View key={order.id} style={styles.orderItem}>
            <View style={styles.orderInfo}>
              <Text style={styles.orderNumber}>Заказ #{order.id}</Text>
              <Text style={styles.orderDate}>
                {new Date(order.delivered_at || order.created_at).toLocaleDateString('ru-RU')}
              </Text>
            </View>
            <Text style={styles.orderEarnings}>+{(order.total * 0.1).toFixed(2)} ₽</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#10B981',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginBottom: 8,
  },
  orderInfo: {
    flex: 1,
  },
  orderNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  orderEarnings: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
});
