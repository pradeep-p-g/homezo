import { View, Text, TouchableOpacity } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth, useSignIn } from "@clerk/expo";
import { useRouter } from "expo-router";

export default function Profile() {
  const { signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace("/sign-in");
    } catch (err) {
      console.error("Error signing in", err);
    }
  };

  return (
    <SafeAreaView className="flex-1 justify-center items-center">
      <View>
        <Text>Profile</Text>
        <TouchableOpacity
          onPress={handleSignOut}
          className="bg-red-600 py-3 px-10 w-full rounded-lg"
        >
          <Text className="text-white">Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
