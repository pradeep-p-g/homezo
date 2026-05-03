import {
  View,
  Text,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth, useSignUp } from "@clerk/expo";
import { Link, Redirect, useRouter } from "expo-router";

export default function SignUp() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { isSignedIn } = useAuth();

  if(signUp.status === "complete" && isSignedIn){
    return null;
  }

  const router = useRouter();

  const isLoading = fetchStatus === "fetching";

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");

  const onSignUpPress = async () => {
    const { error } = await signUp.password({
      emailAddress: email,
      password,
      firstName,
      lastName,
    });

    if (error) {
      alert(error.message);
    }

    if (!error) signUp.verifications.sendEmailCode();
  };

  const onVerifyPress = async () => {
    await signUp.verifications.verifyEmailCode({
        code
    })

    if(signUp.status === "complete"){
        await signUp.finalize({
            navigate: ({decorateUrl}) => {
                const url = decorateUrl("/")
                router.replace(url as any)
            }
        })
    }
  }

  if (
    signUp.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address") &&
    signUp.missingFields.length === 0
  ) {
    return (
      <View className="flex-1 justify-center px-3 py-12">
        <Image
          source={require("../../assets/images/homezo_logo.png")}
          className="w-60 h-20"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold pb-3">Verify account</Text>
        <Text className=" text-gray-500 text-md w-full">
         We have send you a code in your <Text className="text-black font-semibold">{email}</Text>
        </Text>
        <View className=" flex-row gap-3">
          <TextInput
            placeholder="Code"
            placeholderTextColor="gray"
            keyboardType="name-phone-pad"
            value={code}
            onChangeText={setCode}
            className="border border-gray-500 rounded-lg mt-3 px-3 w-full"
            autoCapitalize="none"
          />

          {errors.fields.code && (
            <Text className="text-red-300">
                {errors.fields.code.message}
            </Text>
          )}
        </View>
        <TouchableOpacity onPress={onVerifyPress} className="flex items-center pt-3 bg-red-600 rounded-lg mt-3 py-3">
            {isLoading ? (
                <ActivityIndicator color="white" />
            ) : (
                <Text className="text-md font-semibold text-white">Verify</Text>
            )}  
          </TouchableOpacity>

          <TouchableOpacity onPress={() => signUp.verifications.sendEmailCode()} className="flex items-center mt-3">
            <Text className="font-medium text-lg">I want a new code</Text>
          </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 justify-center px-3 py-12">
          <Image
            source={require("../../assets/images/homezo_logo.png")}
            className="w-60 h-20"
            resizeMode="contain"
          />
          <Text className="text-3xl font-bold pb-3">Create Account</Text>
          <Text className=" text-gray-500 text-xl">
            Find your dream home today
          </Text>
          <View className=" flex-row gap-3">
            <TextInput
              placeholder="First name"
              placeholderTextColor="gray"
              keyboardType="name-phone-pad"
              value={firstName}
              onChangeText={setFirstName}
              className="border border-gray-500 rounded-lg mt-3 px-3 w-[48%]"
              autoCapitalize="words"
            />
            <TextInput
              placeholder="Last name"
              placeholderTextColor="gray"
              keyboardType="name-phone-pad"
              value={lastName}
              onChangeText={setLastName}
              className="border border-gray-500 rounded-lg mt-3 px-3 w-[48%]"
              autoCapitalize="words"
            />
          </View>
          <TextInput
            placeholder="Email"
            placeholderTextColor="gray"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            className="border border-gray-500 rounded-lg mt-3 px-3"
            autoCapitalize="none"
          />
          {errors?.fields?.emailAddress && (
            <Text className="text-red-600">
              {errors?.fields?.emailAddress?.message}
            </Text>
          )}

          <TextInput
            placeholder="Password"
            placeholderTextColor="gray"
            value={password}
            onChangeText={setPassword}
            className="border border-gray-500 rounded-lg mt-3 px-3"
            secureTextEntry
          />

          {errors?.fields?.password && (
            <Text className="text-red-600">
              {errors?.fields?.password?.message}
            </Text>
          )}

          <TouchableOpacity
            onPress={onSignUpPress}
            className="py-3 rounded-lg mt-3 bg-red-600"
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-lg font-bold text-center">
                Sign Up
              </Text>
            )}
          </TouchableOpacity>

          <View className="flex flex-row justify-center mt-4">
            <Text className="text-md font-semibold">
              Already have an account?{" "}
            </Text>
            <Link
              href="/sign-in"
              className="text-red-600 font-md font-semibold"
            >
              Sign in
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
