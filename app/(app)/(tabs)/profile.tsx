import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Link, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Award, Calendar, CheckCircle, Heart, Info, LogOut, ShieldAlert, Sparkles, Trophy, UserCheck } from "lucide-react-native";
import React, { useState } from "react";
import { Alert, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "../../../src/api/supabase";
import Badge from "../../../src/components/Badge";
import Button from "../../../src/components/Button";
import Card from "../../../src/components/Card";
import Input from "../../../src/components/Input";
import Loading from "../../../src/components/Loading";
import { useAuth, useAuthActions } from "../../../src/features/auth/authHooks";
import { getBadgeRank, getEarnedBadges, getNextBadgeMilestone } from "../../../src/utils/badgeSystem";
import { checkDonorEligibility } from "../../../src/utils/eligibility";

export default function ProfileScreen() {
  const queryClient = useQueryClient();
  const { isAuthenticated, profile, user } = useAuth();
  const { logOut, toggleAvailability } = useAuthActions();

  // Manual donation logger form states
  const [hospitalTarget, setHospitalTarget] = useState<string>("");
  const [loggingDonation, setLoggingDonation] = useState<boolean>(false);

  // Interactive Eligibility survey states
  const [surveyStep, setSurveyStep] = useState<number>(0); // 0: intro, 1: surgery, 2: vaccine, 3: medications, 4: results
  const [hasSurgery, setHasSurgery] = useState<boolean>(false);
  const [hasVaccine, setHasVaccine] = useState<boolean>(false);
  const [hasMeds, setHasMeds] = useState<boolean>(false);

  // Sync manual donations list via TanStack Query for cache consistency
  const { data: donationRecords = [], isLoading: loadingRecords, refetch: refetchHistory } = useQuery({
    queryKey: ["donationHistory", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("donation_records")
        .select("*")
        .eq("user_id", user.id)
        .order("donation_date", { ascending: false });
      if (error) throw new Error(error.message);
      return data || [];
    },
    enabled: !!user?.id,
  });

  // Calculate dynamic gamification stats
  const donationStats = {
    total_donations: donationRecords.length,
    total_blood_collected: donationRecords.length * 450, // standard bag volume
  };

  const earnedBadges = getEarnedBadges(donationStats);
  const nextBadgeMilestone = getNextBadgeMilestone(donationStats);
  const currentRank = getBadgeRank(earnedBadges.length);

  // Calculate eligibility details based on clinical status and survey
  const eligibility = checkDonorEligibility({
    age: profile?.age || 25,
    gender: profile?.gender || "Male",
    lastDonationDate: profile?.last_donation || null,
    lastSurgeryDate: hasSurgery ? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() : null, // mock recent surgery if yes
    lastVaccineDate: hasVaccine ? new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() : null, // mock recent vaccine if yes
    hasInfection: hasMeds, // mock medication/infection parameter if yes
  });

  const handleToggleAvailability = async (value: boolean) => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      await toggleAvailability(value);
    } catch (err: any) {
      Alert.alert("Status Error", "Failed to update availability status on server.");
    }
  };

  const handleLogDonation = async () => {
    if (!hospitalTarget.trim()) {
      Alert.alert("Error", "Please enter the center or hospital name.");
      return;
    }

    try {
      setLoggingDonation(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

      const donationDate = new Date().toISOString();

      // 1. Insert manual donation record row
      const { error: dbErr } = await supabase.from("donation_records").insert({
        user_id: user?.id,
        hospital: hospitalTarget,
        blood_group: profile?.blood_group || "O+",
        units: 1,
        city: profile?.city || "Karachi",
        urgency: "standard",
        status: "completed",
        contact_phone: profile?.phone || "",
        contact_email: user?.email || "",
      });

      if (dbErr) throw dbErr;

      // 2. Update donor table's 'last_donation' column to recalculate eligibility
      const { error: profileErr } = await supabase
        .from("donors")
        .update({ last_donation: donationDate })
        .eq("user_id", user?.id);

      if (profileErr) throw profileErr;

      Alert.alert(
        "Donation Logged!",
        `Congratulations! You successfully logged your donation at ${hospitalTarget}. We have updated your badges and stats!`,
        [
          {
            text: "View Badges",
            onPress: () => {
              setHospitalTarget("");
              queryClient.invalidateQueries({ queryKey: ["donationHistory"] });
              queryClient.invalidateQueries({ queryKey: ["donor"] });
            },
          },
        ]
      );
    } catch (err: any) {
      Alert.alert("Logging Failed", err.message || "Failed to log donation.");
    } finally {
      setLoggingDonation(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await logOut();
          router.replace("/welcome");
        },
      },
    ]);
  };

  if (!isAuthenticated) {
    /* GUEST SEEKER CALL-TO-ACTION LAYOUT */
    return (
      <SafeAreaView className="flex-1 bg-white">
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6 py-8 justify-center">
          
          <View className="items-center mb-8">
            <View className="mb-4 h-16 w-16 items-center justify-center rounded-3xl bg-bloodzy-100 shadow-md shadow-bloodzy-600/5">
              <Sparkles size={32} color="#dc2626" />
            </View>
            <Text className="text-3xl font-black tracking-tight text-zinc-900 text-center">
              Register as a Hero
            </Text>
            <Text className="text-zinc-500 mt-3 text-base text-center leading-6.5 px-2">
              Bloodzy connects blood seekers directly with verified donors. Create an account to receive alerts and save lives.
            </Text>
          </View>

          {/* Core Benefits cards */}
          <View className="space-y-4 mb-8">
            <Card variant="flat" className="flex-row items-start space-x-3.5 p-4.5 bg-zinc-50 border border-zinc-100">
              <ShieldAlert size={20} color="#dc2626" />
              <View className="flex-1 ml-2">
                <Text className="text-sm font-bold text-zinc-900">Real-Time Proactive Push</Text>
                <Text className="text-xs text-zinc-500 mt-0.5 leading-4.5">Get notified instantly whenever someone near you requires your matching blood type.</Text>
              </View>
            </Card>

            <Card variant="flat" className="flex-row items-start space-x-3.5 p-4.5 bg-zinc-50 border border-zinc-100">
              <Trophy size={20} color="#dc2626" />
              <View className="flex-1 ml-2">
                <Text className="text-sm font-bold text-zinc-900">Gamification Badging System</Text>
                <Text className="text-xs text-zinc-500 mt-0.5 leading-4.5">Log donation history manually, earn life-saving milestones, and achieve Diamond status.</Text>
              </View>
            </Card>
          </View>

          {/* Auth switches */}
          <Button
            title="Create Donor Profile"
            onPress={() => router.push("/(auth)/register")}
            className="w-full mb-4"
          />

          <TouchableOpacity
            onPress={() => router.push("/(auth)/login")}
            className="w-full py-4.5 rounded-[22px] border-2 border-zinc-900 bg-white items-center justify-center"
          >
            <Text className="text-zinc-900 font-extrabold text-base">
              Sign In to Existing Account
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
    );
  }

  /* AUTHENTICATED REGISTERED DONOR PROFILE VIEW */
  return (
    <SafeAreaView className="flex-1 bg-bloodzy-50/20">
      <StatusBar style="dark" />
      
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        
        {/* Top Header Card */}
        <View className="bg-white border-b border-zinc-100 px-6 pt-6 pb-7 shadow-sm shadow-zinc-950/5">
          <View className="flex-row justify-between items-center">
            
            {/* Donor basic detail */}
            <View className="flex-row items-center space-x-3.5">
              <View className="h-14 w-14 rounded-full bg-bloodzy-600 items-center justify-center mr-3.5 shadow-md shadow-bloodzy-600/20">
                <Text className="text-2xl font-black text-white">
                  {profile?.blood_group || "O+"}
                </Text>
              </View>
              <View className="justify-center">
                <Text className="text-lg font-black text-zinc-900 leading-6">
                  {profile?.name || "Life Saver"}
                </Text>
                <View className="flex-row items-center space-x-1.5 mt-1">
                  <MapPin size={12} color="#71717a" />
                  <Text className="text-xs text-zinc-500 font-semibold ml-0.5">
                    {profile?.city}
                  </Text>
                </View>
              </View>
            </View>

            {/* Rank badge */}
            <View className="bg-amber-100 border border-amber-200/50 rounded-full px-3 py-1 flex-row items-center">
              <Trophy size={12} color="#b45309" fill="#b45309" />
              <Text className="text-[10px] font-black text-amber-800 tracking-wider uppercase ml-1">
                {currentRank}
              </Text>
            </View>

          </View>

          {/* Availability switch bar */}
          <View className="mt-6 flex-row justify-between items-center bg-zinc-50 border border-zinc-100 p-4 rounded-2xl">
            <View className="flex-1 mr-3">
              <Text className="text-sm font-bold text-zinc-900">Live Availability</Text>
              <Text className="text-xs text-zinc-500 mt-0.5 leading-4">
                Toggle on to be visible on search list maps in emergencies.
              </Text>
            </View>
            <Switch
              value={profile?.available ?? true}
              onValueChange={handleToggleAvailability}
              trackColor={{ false: "#e4e4e7", true: "#fca5a5" }}
              thumbColor={profile?.available ? "#dc2626" : "#a1a1aa"}
            />
          </View>
        </View>

        <View className="px-6 py-6 space-y-6">
          
          {/* Donations & Next Date Stats row */}
          <View className="flex-row justify-between">
            <Card variant="bordered" className="w-[48%] py-4.5 items-center justify-center">
              <Heart size={20} color="#dc2626" fill="#dc2626" />
              <Text className="text-2xl font-black text-zinc-900 mt-2">
                {donationStats.total_donations}
              </Text>
              <Text className="text-[10px] font-black text-zinc-400 uppercase tracking-wider mt-0.5 text-center">
                Total Drops
              </Text>
            </Card>

            <Card variant="bordered" className="w-[48%] py-4.5 items-center justify-center">
              <Calendar size={20} color="#dc2626" />
              <Text className="text-2xl font-black text-zinc-900 mt-2">
                {eligibility.eligible ? "Now" : `${eligibility.daysRemaining}d`}
              </Text>
              <Text className="text-[10px] font-black text-zinc-400 uppercase tracking-wider mt-0.5 text-center">
                Next Eligible
              </Text>
            </Card>
          </View>

          {/* Interactive Eligibility checker card */}
          <View className="space-y-2">
            <Text className="text-xs font-black uppercase text-zinc-400 tracking-wider">
              Eligibility Survey Wizard
            </Text>

            <Card variant="bordered" className="bg-white">
              {surveyStep === 0 && (
                <View className="items-center py-2 text-center">
                  <UserCheck size={28} color="#dc2626" />
                  <Text className="text-base font-extrabold text-zinc-900 mt-2 text-center">Clinical Survey Wizard</Text>
                  <Text className="text-xs text-zinc-500 text-center mt-1 px-4 leading-4.5">
                    Assess your medical eligibility to donate blood in under 10 seconds.
                  </Text>
                  <Button
                    title="Start Survey"
                    onPress={() => setSurveyStep(1)}
                    variant="outline"
                    size="sm"
                    className="mt-4"
                  />
                </View>
              )}

              {surveyStep === 1 && (
                <View className="py-2">
                  <Text className="text-sm font-bold text-zinc-800 leading-5">Q1: Have you had any major surgeries within the past 6 months?</Text>
                  <View className="flex-row space-x-3 mt-4">
                    <TouchableOpacity onPress={() => { setHasSurgery(true); setSurveyStep(2); }} className="flex-1 py-3 bg-zinc-900 rounded-xl items-center">
                      <Text className="text-white font-extrabold text-xs">YES</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { setHasSurgery(false); setSurveyStep(2); }} className="flex-1 py-3 bg-white border border-zinc-200 rounded-xl items-center">
                      <Text className="text-zinc-800 font-extrabold text-xs">NO</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {surveyStep === 2 && (
                <View className="py-2">
                  <Text className="text-sm font-bold text-zinc-800 leading-5">Q2: Have you received any vaccinations within the last 14 days?</Text>
                  <View className="flex-row space-x-3 mt-4">
                    <TouchableOpacity onPress={() => { setHasVaccine(true); setSurveyStep(3); }} className="flex-1 py-3 bg-zinc-900 rounded-xl items-center">
                      <Text className="text-white font-extrabold text-xs">YES</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { setHasVaccine(false); setSurveyStep(3); }} className="flex-1 py-3 bg-white border border-zinc-200 rounded-xl items-center">
                      <Text className="text-zinc-800 font-extrabold text-xs">NO</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {surveyStep === 3 && (
                <View className="py-2">
                  <Text className="text-sm font-bold text-zinc-800 leading-5">Q3: Are you currently taking any restricted clinical medications?</Text>
                  <View className="flex-row space-x-3 mt-4">
                    <TouchableOpacity onPress={() => { setHasMeds(true); setSurveyStep(4); }} className="flex-1 py-3 bg-zinc-900 rounded-xl items-center">
                      <Text className="text-white font-extrabold text-xs">YES</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { setHasMeds(false); setSurveyStep(4); }} className="flex-1 py-3 bg-white border border-zinc-200 rounded-xl items-center">
                      <Text className="text-zinc-800 font-extrabold text-xs">NO</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {surveyStep === 4 && (
                <View className="items-center py-2 text-center">
                  <View className={`h-11 w-11 rounded-full items-center justify-center ${
                    eligibility.eligible ? "bg-green-100" : "bg-rose-100"
                  }`}>
                    <CheckCircle size={22} color={eligibility.eligible ? "#16a34a" : "#dc2626"} />
                  </View>
                  
                  <Text className={`text-base font-extrabold mt-3 text-center ${
                    eligibility.eligible ? "text-green-700" : "text-rose-600"
                  }`}>
                    {eligibility.eligible ? "✓ Eligible to Donate!" : "Unavailable to Donate"}
                  </Text>
                  
                  <Text className="text-xs text-zinc-500 text-center mt-1 px-4 leading-4.5">
                    {eligibility.eligible 
                      ? "You satisfy all emergency clinical checks and are eligible to donate." 
                      : eligibility.reasons[0] || "We have identified clinical constraints."}
                  </Text>

                  <Button
                    title="Retake Survey"
                    onPress={() => { setSurveyStep(0); setHasSurgery(false); setHasVaccine(false); setHasMeds(false); }}
                    variant="outline"
                    size="sm"
                    className="mt-4"
                  />
                </View>
              )}
            </Card>
          </View>

          {/* Manual Donation Logging wrapper */}
          <View className="space-y-2">
            <Text className="text-xs font-black uppercase text-zinc-400 tracking-wider">
              Manual Donation Logger
            </Text>

            <Card variant="bordered">
              <Text className="text-sm font-bold text-zinc-800 mb-1.5 ml-1">Log a New Donation</Text>
              <Text className="text-xs text-zinc-500 mb-4 leading-4.5 ml-1">
                Completed a donation? Type the center or hospital name below to record it and earn milestones!
              </Text>
              
              <Input
                placeholder="e.g. Edhi Blood Bank, Karachi"
                value={hospitalTarget}
                onChangeText={(val) => setHospitalTarget(val)}
                className="mb-3.5"
              />

              <Button
                title="Log Donation Drop"
                onPress={handleLogDonation}
                loading={loggingDonation}
                className="w-full"
              />
            </Card>
          </View>

          {/* Gamified Achievements Badge Showcase */}
          <View className="space-y-2.5">
            <View className="flex-row justify-between items-center mb-1">
              <Text className="text-xs font-black uppercase text-zinc-400 tracking-wider">
                Earned Badges ({earnedBadges.length})
              </Text>
              
              {nextBadgeMilestone && (
                <Text className="text-[10px] font-black text-bloodzy-600 uppercase tracking-wider">
                  Next: {nextBadgeMilestone.badge.name} ({nextBadgeMilestone.progress.percentage}%)
                </Text>
              )}
            </View>

            {earnedBadges.length === 0 ? (
              <Card variant="flat" className="items-center py-6 text-center border border-dashed border-zinc-200">
                <Trophy size={32} color="#a1a1aa" className="opacity-40" />
                <Text className="text-sm font-bold text-zinc-800 mt-2">No Badges Yet</Text>
                <Text className="text-xs text-zinc-400 mt-1 leading-4 text-center px-6">
                  Log your first manual blood donation drop to instantly unlock the "First Drop" badge!
                </Text>
              </Card>
            ) : (
              <View className="flex-row flex-wrap justify-start">
                {earnedBadges.map((badge) => (
                  <View key={badge.id} className="w-[48%] mr-[4%] mb-[4%]">
                    <Badge badge={badge} unlocked={true} />
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Sign Out triggers */}
          <View className="pt-6 border-t border-zinc-150">
            <TouchableOpacity
              onPress={handleSignOut}
              className="w-full py-4.5 rounded-[22px] border border-rose-200 bg-rose-50/20 items-center justify-center flex-row space-x-1.5"
            >
              <LogOut size={16} color="#e11d48" />
              <Text className="text-rose-600 font-extrabold text-base ml-1">
                Sign Out Account
              </Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>

    </SafeAreaView>
  );
}
