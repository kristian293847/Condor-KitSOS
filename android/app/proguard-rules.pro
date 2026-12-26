# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Condor KitSOS — ProGuard / R8 rules for Release builds

# Google Play Billing & react-native-iap
-keep class com.android.vending.billing.** { *; }
-keep class com.android.billingclient.** { *; }
-keep class com.dooboolab.rniap.** { *; }

# react-native-mmkv (encrypted local storage)
-keep class com.mrousavy.mmkv.** { *; }
-keep class com.tencent.mmkv.** { *; }

# react-native-keychain (Android Keystore)
-keep class com.oblador.keychain.** { *; }

# react-native-sensors & react-native-torch
-keep class com.sensors.** { *; }
-keep class com.cubicphuse.RCTTorch.** { *; }
