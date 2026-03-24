import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { api } from "./api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldSetBadge: false
  })
});

export function configureNotificationBehavior() {
  return Notifications;
}

export async function registerForRemoteNotifications(authToken: string) {
  if (!Device.isDevice) {
    return null;
  }

  const permissionStatus = await Notifications.getPermissionsAsync();
  let finalStatus = permissionStatus.status;

  if (finalStatus !== "granted") {
    const permissionRequest = await Notifications.requestPermissionsAsync();
    finalStatus = permissionRequest.status;
  }

  if (finalStatus !== "granted") {
    return null;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("class-reminders", {
      name: "Class reminders",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#38BDF8"
    });
  }

  const tokenResponse = await Notifications.getDevicePushTokenAsync();
  const token = tokenResponse.data;

  if (!token) {
    return null;
  }

  await api.post(
    "/api/devices/register",
    {
      token,
      platform: Platform.OS
    },
    {
      headers: {
        Authorization: `Bearer ${authToken}`
      }
    }
  );

  return token;
}
