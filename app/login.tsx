import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import { Redirect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/auth-context";
import { fonts, radius, type Palette } from "@/constants/theme";
import { useStyles, useTheme } from "@/context/theme-context";

export default function LoginScreen() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { session, loading, signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && session) {
    return <Redirect href="/(tabs)" />;
  }

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    const { error } = await signIn(email.trim(), password);
    setSubmitting(false);
    if (error) setError(error);
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.brand}>
        <View style={styles.markTile}>
          <Image source={require("@/assets/mark.png")} style={styles.brandMark} resizeMode="contain" />
        </View>
        <Text style={styles.title}>VatFlow</Text>
        <Text style={styles.subtitle}>Ledger & VAT desk</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputWrap}>
          <Ionicons name="mail-outline" size={18} color={colors.inkFaint} />
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor={colors.inkFaint}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.inputWrap}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.inkFaint} />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor={colors.inkFaint}
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            hitSlop={8}
            accessibilityLabel={showPassword ? "Hide password" : "Show password"}
          >
            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={colors.inkFaint} />
          </Pressable>
        </View>

        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color={colors.critical} />
            <Text style={styles.error}>{error}</Text>
          </View>
        )}

        <Pressable
          style={[styles.button, (submitting || !email || !password) && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={submitting || !email || !password}
        >
          {submitting ? <ActivityIndicator color={colors.brandInk} /> : <Text style={styles.buttonText}>Sign in</Text>}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    container: { flex: 1, justifyContent: "center", paddingHorizontal: 28, backgroundColor: colors.background },
    brand: { alignItems: "center", marginBottom: 36 },
    markTile: {
      width: 64,
      height: 64,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface2,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 18,
    },
    brandMark: { width: 40, height: 40 },
    title: { fontSize: 26, color: colors.ink, fontFamily: fonts.semibold, letterSpacing: -0.5 },
    subtitle: { fontSize: 14, color: colors.inkSoft, marginTop: 4, fontFamily: fonts.regular },
    form: { gap: 12 },
    inputWrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
      borderRadius: radius.row,
      paddingHorizontal: 14,
      height: 52,
    },
    input: { flex: 1, fontSize: 16, color: colors.ink, height: "100%", fontFamily: fonts.regular },
    errorBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.criticalBg,
      borderRadius: radius.row,
      padding: 12,
    },
    error: { color: colors.critical, fontSize: 13, flex: 1, fontFamily: fonts.regular },
    button: {
      backgroundColor: colors.brand,
      borderRadius: radius.pill,
      height: 52,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 6,
    },
    buttonDisabled: { opacity: 0.5 },
    buttonText: { color: colors.brandInk, fontSize: 16, fontFamily: fonts.semibold },
  });
