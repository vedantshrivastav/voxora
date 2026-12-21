import colors from "@/constant/colors";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SignIn() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS == "ios" ? "padding" : undefined}
    >
      <View
        className="flex-1 justify-center gap-4 px-7"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 16 }}
      >
        <View>
          <Text className="text-[17px] text-muted">
            Your ideas, voiced in minutes
          </Text>
        </View>
        <View className="gap-1 rounded-button border border-line bg-card px-3.5 py-2.5">
          <Text>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="go"
            // onSubmitEditing={sendCode}
            // className={input}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          className="h-[52px] items-center justify-center rounded-button bg-button active:opacity-80"
        >
          <Text className="text-base font-bold text-on-button">Continue</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
