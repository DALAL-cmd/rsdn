import { NotoNaskhArabic_400Regular } from '@expo-google-fonts/noto-naskh-arabic/400Regular';
import { NotoNaskhArabic_600SemiBold } from '@expo-google-fonts/noto-naskh-arabic/600SemiBold';
import { NotoNaskhArabic_700Bold } from '@expo-google-fonts/noto-naskh-arabic/700Bold';
import { SourceSerif4_700Bold } from '@expo-google-fonts/source-serif-4/700Bold';
import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, I18nManager, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav, BuildSheet, InfoSheet, Morning, ParentGate, Toast } from './src/components/Overlays';
import { BuildHeader, CityBody, CityHeader } from './src/screens/City';
import { Me, Paper, People } from './src/screens/Tabs';
import { Welcome } from './src/screens/Welcome';
import { color } from './src/theme';
import { useGame } from './src/useGame';

// The app is Arabic-only for now; layout direction is set explicitly on the root view,
// so the device-level RTL flip is disabled to keep left/right deterministic.
I18nManager.allowRTL(false);

// Keep the native splash up until fonts and the saved city are loaded.
SplashScreen.preventAutoHideAsync().catch(() => {});

function Root() {
  const game = useGame();
  const [fontsLoaded] = useFonts({ NotoNaskhArabic_400Regular, NotoNaskhArabic_600SemiBold, NotoNaskhArabic_700Bold, SourceSerif4_700Bold });
  const insets = useSafeAreaInsets();
  const win = useWindowDimensions();
  const width = Math.min(win.width, 480);
  const [gate, setGate] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const { save, ui } = game;
  const onCity = save.started && save.tab === 'city';
  const sky = useRef(new Animated.Value(onCity ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(sky, { toValue: onCity ? 1 : 0, duration: 400, useNativeDriver: true }).start();
  }, [onCity]);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [save.tab, ui.building]);

  const loaded = game.ready && fontsLoaded;
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: color.cream }} />;

  const navBottom = Math.max(14, insets.bottom);

  return (
    <View style={{ flex: 1, backgroundColor: color.cream, alignItems: 'center' }}>
      <StatusBar style={ui.night ? 'light' : 'dark'} />
      <View style={{ flex: 1, width, direction: 'rtl' }}>
        {!save.started ? (
          <>
            <LinearGradient colors={[color.accent200, color.cream]} locations={[0, 0.7]} style={StyleSheet.absoluteFill} />
            <View style={{ flex: 1, paddingTop: insets.top }}>
              <Welcome game={game} width={width} bottomInset={insets.bottom} />
            </View>
          </>
        ) : (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: sky }]} pointerEvents="none">
              <LinearGradient colors={[color.accent300, color.accent100, color.cream]} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />
            </Animated.View>

            <View style={{ flex: 1, paddingTop: insets.top }}>
              {!ui.building && save.tab === 'city' && <CityHeader game={game} />}
              {ui.building && <BuildHeader game={game} />}
              <ScrollView
                ref={scroll}
                style={{ flex: 1 }}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: ui.building ? 330 : 120 + navBottom }}
              >
                {save.tab === 'city' && <CityBody game={game} width={width} />}
                {save.tab === 'paper' && <Paper game={game} />}
                {save.tab === 'people' && <People game={game} />}
                {save.tab === 'me' && <Me game={game} onReset={() => setGate(true)} />}
              </ScrollView>
            </View>

            {ui.building ? <BuildSheet game={game} bottomInset={insets.bottom} /> : <BottomNav game={game} bottom={navBottom} />}
            {ui.info && !ui.building && save.tab === 'city' && <InfoSheet game={game} bottom={navBottom + 90} />}
            <Toast toast={ui.toast} top={insets.top + 6} />
            {ui.night && <Morning game={game} top={insets.top} bottom={insets.bottom} />}
            <ParentGate
              visible={gate}
              onClose={() => setGate(false)}
              onPass={() => {
                setGate(false);
                game.reset();
              }}
            />
          </>
        )}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Root />
    </SafeAreaProvider>
  );
}
