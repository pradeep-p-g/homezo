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
import { useSignIn } from "@clerk/expo";
import { Link, Redirect, useRouter } from "expo-router";

export default function SignIn() {
  const { signIn, errors, fetchStatus } = useSignIn();

  const router = useRouter();

  const isLoading = fetchStatus === "fetching";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");

  const onSignInPress = async () => {
    const { error } = await signIn.password({
      emailAddress: email,
      password,
    });

    if (error) {
      alert(error.message);
    }

    if(signIn.status === "complete"){
        await signIn.finalize({
            navigate: ({session,decorateUrl}) => {
                if(session.currentTask){
                    console.log(session?.currentTask)
                    return;
                }

                const url = decorateUrl("/")
                router.replace(url as any)
            }

        })
    } else if(signIn.status === "needs_second_factor"){
        await signIn.mfa.sendPhoneCode()
    } else if(signIn.status === "needs_client_trust"){
        const emailCodeFactor =signIn.supportedSecondFactors.find((factor) => factor.strategy === "email_code")
        if(emailCodeFactor){
            await signIn.mfa.sendEmailCode();
        }
    }else{
        console.error("Sign in attempt not complete",signIn)
    }

  };

  const onVerifyPress = async () => {
   await signIn.mfa.verifyEmailCode({
    code
   })

   if(signIn.status === "complete"){
     await signIn.finalize({
        navigate: ({session,decorateUrl}) => {
            if(session?.currentTask){
                console.log(session?.currentTask)
                return
            }

            const url = decorateUrl("/")
            router.replace(url as any)
        }
     })
   }
  }


  if (signIn.status === "needs_client_trust") {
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

          {errors?.fields?.code && (
            <Text className="text-red-300">
                {errors?.fields?.code?.message}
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

          <TouchableOpacity onPress={() => signIn.mfa.sendEmailCode()} className="flex items-center mt-3">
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
          <Text className="text-3xl font-bold pb-3">Welcome Back!</Text>
          <Text className=" text-gray-500 text-xl">
            Sign In to your account
          </Text>
          <TextInput
            placeholder="Email"
            placeholderTextColor="gray"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            className="border border-gray-500 rounded-lg mt-3 px-3"
            autoCapitalize="none"
          />
          {errors?.fields?.identifier && (
            <Text className="text-red-600">
              {errors?.fields?.identifier?.message}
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
            onPress={onSignInPress}
            className="py-3 rounded-lg mt-3 bg-red-600"
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-lg font-bold text-center">
                Sign In
              </Text>
            )}
          </TouchableOpacity>

          <View className="flex flex-row justify-center mt-4">
            <Text className="text-md font-semibold">
              Don't have an account? 
            </Text>
            <Link
              href="/sign-up"
              className="text-red-600 font-md font-semibold"
            >
              Sign Up
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
