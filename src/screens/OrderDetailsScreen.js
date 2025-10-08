import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { ordersAPI } from '../services/api';

export default function OrderDetailsScreen({ route, navigation }) {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
    const interval = setInterval(loadOrder, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadOrder = async () => {
    try {
      const response = await ordersAPI.getById(orderId);
      setOrder(response.data);
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось загрузить заказ');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteDelivery = async () => {
    Alert.alert(
      'Подтверждение',
      'Подтвердить доставку заказа?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Подтвердить',
          onPress: async () => {
            try {
              await ordersAPI.updateStatus(orderId, 'delivered');
              Alert.alert('Успешно', 'Заказ доставлен', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error) {
              Alert.alert('Ошибка', 'Не удалось обновить статус');
            }
          },
        },
      ]
    );
  };

  const handleCallCustomer = () => {
    if (order?.customer?.phone) {
      Linking.openURL(`tel:${order.customer.phone}`);
    }
  };

  const handleNavigate = () => {
    if (order?.spot?.coordinates) {
      const { lat, lon } = order.spot.coordinates;
      Linking.openURL(`https://maps.google.com/?q=${lat},${lon}`);
    } else {
      Alert.alert('Информация', 'Координаты спота недоступны');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Заказ не найден</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Информация о заказе</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Номер заказа:</Text>
            <Text style={styles.infoValue}>#{order.id}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Статус:</Text>
            <Text style={[styles.infoValue, styles.statusValue]}>{order.status}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Сумма:</Text>
            <Text style={[styles.infoValue, styles.priceValue]}>{order.total} ₽</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Доставка</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Спот:</Text>
            <Text style={styles.infoValue}>{order.spot?.number || 'N/A'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Заведение:</Text>
            <Text style={styles.infoValue}>{order.establishment?.name || 'N/A'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Клиент:</Text>
            <Text style={styles.infoValue}>{order.customer?.name || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Состав заказа</Text>
          {order.items?.map((item, index) => (
            <View key={index} style={styles.orderItem}>
              <Text style={styles.orderItemName}>
                {item.dish?.name || 'Блюдо'} × {item.quantity}
              </Text>
              <Text style={styles.orderItemPrice}>{item.price * item.quantity} ₽</Text>
            </View>
          ))}
        </View>

        {order.comment && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Комментарий</Text>
            <Text style={styles.commentText}>{order.comment}</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={handleCallCustomer}>
            <Text style={styles.actionIcon}>📞</Text>
            <Text style={styles.actionText}>Позвонить</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleNavigate}>
            <Text style={styles.actionIcon}>🗺️</Text>
            <Text style={styles.actionText}>Навигация</Text>
          </TouchableOpacity>
        </View>

        {order.status === 'delivering' && (
          <TouchableOpacity style={styles.completeButton} onPress={handleCompleteDelivery}>
            <Text style={styles.completeButtonText}>Завершить доставку</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: '#EF4444',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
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
  statusValue: {
    color: '#10B981',
    textTransform: 'capitalize',
  },
  priceValue: {
    color: '#10B981',
    fontSize: 16,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  orderItemName: {
    fontSize: 14,
    color: '#6B7280',
  },
  orderItemPrice: {
    fontSize: 14,
    color: '#374151',
  },
  commentText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  completeButton: {
    backgroundColor: '#10B981',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
