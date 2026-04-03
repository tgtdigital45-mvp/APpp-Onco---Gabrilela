import { Platform } from "react-native";

/**
 * Servidor de Notificações Emerald - Camada de Abstração Sênior
 */

class NotificationService {
  private isInitialized = false;

  private get Notifications() {
    return require("expo-notifications");
  }

  constructor() {
    // A inicialização agora acontece de forma preguiçosa (lazy)
  }

  private setupHandler() {
    if (this.isInitialized || Platform.OS === 'web') return;
    
    this.Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    
    this.isInitialized = true;
  }

  async scheduleLocalNotification(title: string, body: string, seconds: number) {
    try {
      this.setupHandler();
      const { status } = await this.Notifications.getPermissionsAsync();
      if (status !== 'granted') {
        const { status: newStatus } = await this.Notifications.requestPermissionsAsync();
        if (newStatus !== 'granted') return null;
      }

      if (seconds <= 0) return null;

      return await this.Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: true,
          priority: this.Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: {
          type: this.Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds,
          repeats: true,
        },
      });
    } catch (error) {
      console.warn("[NotificationService] Erro ao agendar:", error);
      return null;
    }
  }

  async cancelAllNotifications() {
    try {
      return await this.Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      return null;
    }
  }
}

export const notificationService = new NotificationService();
