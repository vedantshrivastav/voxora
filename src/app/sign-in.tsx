import { CodeInput } from "@/components/CodeInput";
import { Wordmark } from "@/components/wordmark";
import colors from "@/constant/colors";
import { messageFor } from "@/lib/errors";
import { isClerkAPIResponseError, useSignIn, useSignUp } from "@clerk/expo";
import { router } from "expo-router";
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

const field = "gap-1 rounded-button border border-line bg-card px-3.5 py-2.5";
const input = "min-h-6 p-0 text-base tracking-normal text-ink";

type Step = "email" | "name" | "code";

function isMissingAccount(error: unknown) {
  return (
    isClerkAPIResponseError(error) &&
    error.errors[0]?.code === "form_identifier_not_found"
  );
}

export default function SignIn() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<Step>("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const emailAddress = email.trim();
  const isSignUp = firstName.trim() !== "";
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();

  const finishOptions = {
    // Stack.Protected in the root layout swaps to the tabs once the session is active
    navigate: () => router.replace("/"),
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(messageFor(e) ?? null);
    }
    setBusy(false);
  };

  const sendCode = () =>
    run(async () => {
      if (!emailAddress) return;
      const { error: sendError } = await signIn.emailCode.sendCode({
        emailAddress,
      });
      if (isMissingAccount(sendError)) return setStep("name");
      if (sendError) throw sendError;
      setStep("code");
    });

  const createAccount = () =>
    run(async () => {
      if (!firstName.trim() || !lastName.trim())
        throw new Error("Enter your first and last name.");
      // Needs "First and last name" turned on in the Clerk dashboard (User & authentication)
      const { error: createError } = await signUp.create({
        emailAddress,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });
      if (createError) throw createError;
      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (sendError) throw sendError;
      setStep("code");
    });

  const verify = (value = code) => {
    if (value.length < 6 || busy) return;
    return run(async () => {
      if (isSignUp) {
        const { error: verifyError } =
          await signUp.verifications.verifyEmailCode({ code: value });
        if (verifyError) throw verifyError;
        if (signUp.status !== "complete") {
          throw new Error(
            "Sign-up needs more details. Check the required fields in the Clerk dashboard.",
          );
        }
        await signUp.finalize(finishOptions);
      } else {
        const { error: verifyError } = await signIn.emailCode.verifyCode({
          code: value,
        });
        if (verifyError) throw verifyError;
        if (signIn.status !== "complete")
          throw new Error(
            "This account needs another sign-in step we don't support yet.",
          );
        await signIn.finalize(finishOptions);
      }
    });
  };

  const startOver = () => {
    setStep("email");
    setFirstName("");
    setLastName("");
    setCode("");
    setError(null);
  };

  const submit = { email: sendCode, name: createAccount, code: () => verify() }[
    step
  ];
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS == "ios" ? "padding" : undefined}
    >
      <View
        className="flex-1 justify-center gap-4 px-7"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 16 }}
      >
        <View className="mb-2 gap-3">
          <Wordmark height={35} color={colors.ink} />
          <Text className="text-[17px] text-muted">
            Your ideas, voiced in minutes
          </Text>
        </View>
        {step === "email" && (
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
        )}
        // if step is name
        {step === "name" && (
          <>
            <View>
              <Text className="mb-0.5 text-xl font-bold text-ink">
                Create your account
              </Text>
              <Text className="text-[13px] text-muted">{emailAddress}</Text>
            </View>
            <View className="flex-row gap-2.5">
              <View className={`${field} flex-1`}>
                <Text className="text-[13px] text-muted">First name</Text>
                <TextInput
                  value={firstName}
                  onChangeText={setFirstName}
                  autoCapitalize="words"
                  autoComplete="given-name"
                  textContentType="givenName"
                  autoFocus
                  returnKeyType="next"
                  className={input}
                />
              </View>
              <View className={`${field} flex-1`}>
                <Text className="text-[13px] text-muted">Last name</Text>
                <TextInput
                  value={lastName}
                  onChangeText={setLastName}
                  autoCapitalize="words"
                  autoComplete="family-name"
                  textContentType="familyName"
                  returnKeyType="go"
                  onSubmitEditing={createAccount}
                  className={input}
                />
              </View>
            </View>
          </>
        )}
        // if step is code
        {step === "code" && (
          <View className="gap-2.5">
            <Text className="text-[13px] text-muted">
              Code sent to {emailAddress}
            </Text>
            {/* Verifies on its own once all 6 digits are in */}
            <CodeInput
              value={code}
              onChangeText={setCode}
              onComplete={verify}
            />
          </View>
        )}
        {error && <Text className="text-sm text-danger">{error}</Text>}
        <Pressable
          disabled={busy}
          onPress={submit}
          accessibilityRole="button"
          className="h-[52px] items-center justify-center rounded-button bg-button active:opacity-80"
        >
          <Text className="text-base font-bold text-on-button">Continue</Text>
        </Pressable>
        {step === "email" ? (
          <Text className="text-center text-[13px] text-muted">
            We&apos;ll email you a 6-digit code
          </Text>
        ) : (
          <Pressable accessibilityRole="button" onPress={startOver} hitSlop={8}>
            <Text className="text-center text-[15px] font-bold text-accent">
              Use a different email
            </Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
