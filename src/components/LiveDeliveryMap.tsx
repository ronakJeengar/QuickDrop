import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { QuickDropIcon } from './svg/QuickDropIcons';
import { LiveMapBackdropSvg } from './svg/QuickDropIllustrations';
import { ThemePalette, useResponsive } from '../theme';
import { OrderStage } from '../types/commerce';

interface LiveDeliveryMapProps {
  theme: ThemePalette;
  stage: OrderStage;
  riderName: string;
  riderVehicle?: string;
  distanceKm?: number;
  checkpoint?: string;
  etaMins: number;
  autoSimulate: boolean;
  onToggleAutoSimulate: () => void;
}

const STAGE_PROGRESS: Record<OrderStage, number> = {
  confirmed: 0.1,
  packing: 0.28,
  assigned: 0.48,
  out_for_delivery: 0.78,
  delivered: 1,
  cancelled: 0,
};

export function LiveDeliveryMap({
  theme,
  stage,
  riderName,
  riderVehicle,
  distanceKm,
  checkpoint,
  etaMins,
  autoSimulate,
  onToggleAutoSimulate,
}: LiveDeliveryMapProps) {
  const r = useResponsive();
  const [canvasWidth, setCanvasWidth] = useState(320);
  const targetProgress = STAGE_PROGRESS[stage] ?? 0.1;

  const progressAnim = useRef(new Animated.Value(targetProgress)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(progressAnim, {
      toValue: targetProgress,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [progressAnim, targetProgress]);

  useEffect(() => {
    if (stage === 'delivered' || stage === 'cancelled') {
      pulseAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim, stage]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - canvasWidth) > 2) {
      setCanvasWidth(w);
    }
  };

  const trackStart = 36;
  const trackEnd = Math.max(trackStart + 80, canvasWidth - 44);
  const trackSpan = trackEnd - trackStart;

  const riderLeft = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [trackStart - 18, trackEnd - 18],
  });

  const riderTop = progressAnim.interpolate({
    inputRange: [0, 0.35, 0.7, 1],
    outputRange: [112, 74, 96, 62],
  });

  const activeLineWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [12, trackSpan],
  });

  const radarScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.9],
  });

  const radarOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0],
  });

  const isDelivered = stage === 'delivered';
  const isCancelled = stage === 'cancelled';

  const distanceLabel = isDelivered
    ? 'Arrived'
    : isCancelled
      ? 'Cancelled'
      : `${(distanceKm ?? 1.2).toFixed(1)} km away`;

  return (
    <View
      testID="live-delivery-map"
      onLayout={handleLayout}
      style={[
        styles.mapCard,
        {
          borderColor: theme.divider,
          backgroundColor: theme.cardBg,
        },
      ]}>
      {/* Stylized Neighbourhood SVG Map Canvas */}
      <View
        style={[
          styles.canvas,
          {
            height: r.mapCanvasHeight,
            backgroundColor: theme.isDark ? '#1A1816' : '#F3EFE9',
          },
        ]}>
        <View pointerEvents="none" style={styles.mapSvgLayer}>
          <LiveMapBackdropSvg
            width={canvasWidth}
            height={r.mapCanvasHeight}
            isDark={theme.isDark}
          />
        </View>
        <View style={styles.parkLabelRow}>
          <QuickDropIcon name="tree" size={11} color={theme.vegGreen} filled />
          <Text style={[styles.parkLabel, { color: theme.vegGreen }]}>
            Park
          </Text>
        </View>
        <Text style={[styles.streetTagTop, { color: theme.textMuted }]}>
          100 FEET RD
        </Text>
        <Text style={[styles.streetTagBottom, { color: theme.textMuted }]}>
          12TH MAIN
        </Text>

        {/* Top Overlays */}
        <View style={styles.topOverlayRow}>
          <View
            style={[
              styles.gpsPill,
              { backgroundColor: theme.brandDeep },
            ]}>
            <View
              style={[
                styles.gpsDot,
                {
                  backgroundColor: isDelivered
                    ? theme.success
                    : isCancelled
                      ? theme.error
                      : theme.badgeYellowBg,
                },
              ]}
            />
            <Text style={styles.gpsText}>
              {isDelivered
                ? 'DELIVERED'
                : isCancelled
                  ? 'CANCELLED'
                  : `LIVE GPS · ${distanceLabel}`}
            </Text>
          </View>

          {!isDelivered && !isCancelled ? (
            <Pressable
              testID="auto-simulate-toggle"
              onPress={onToggleAutoSimulate}
              style={[
                styles.autoPill,
                autoSimulate
                  ? {
                      backgroundColor: theme.badgeYellowBg,
                      borderColor: theme.brandOrange,
                    }
                  : {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.chipBorder,
                    },
              ]}>
              <Text
                style={[
                  styles.autoText,
                  {
                    color: autoSimulate
                      ? theme.badgeYellowText
                      : theme.textSecondary,
                  },
                ]}>
                {autoSimulate ? '● Live Moving' : '▶ Auto-Track'}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* Base Route Track */}
        <View
          style={[
            styles.routeBaseLine,
            {
              left: trackStart,
              width: trackSpan,
              backgroundColor: theme.divider,
            },
          ]}
        />

        {/* Completed Active Route Track */}
        <Animated.View
          style={[
            styles.routeActiveLine,
            {
              left: trackStart,
              width: activeLineWidth,
              backgroundColor: theme.brandOrange,
            },
          ]}
        />

        {/* Dark Store Origin Pin */}
        <View
          style={[
            styles.hubPinWrap,
            {
              left: trackStart - 16,
              backgroundColor: theme.cardBg,
              borderColor: theme.inputBorder,
            },
          ]}>
          <QuickDropIcon
            name="store"
            size={17}
            color={theme.isDark ? theme.textPrimary : theme.brandDeep}
            filled
          />
        </View>

        {/* Doorstep Destination Pin */}
        <View
          style={[
            styles.homePinWrap,
            {
              left: trackEnd - 16,
              backgroundColor: theme.screenBg,
              borderColor: theme.brandOrange,
            },
          ]}>
          <QuickDropIcon
            name="home"
            size={17}
            color={theme.brandOrange}
            filled
          />
        </View>

        {/* Moving Rider Scooter Pin + Radar Pulse */}
        {!isCancelled ? (
          <Animated.View
            testID="live-rider-pin"
            style={[
              styles.riderMarkerWrap,
              {
                left: riderLeft,
                top: riderTop,
              },
            ]}>
            {!isDelivered ? (
              <Animated.View
                style={[
                  styles.radarRing,
                  {
                    backgroundColor: theme.brandOrange,
                    opacity: radarOpacity,
                    transform: [{ scale: radarScale }],
                  },
                ]}
              />
            ) : null}
            <View
              style={[
                styles.riderCircle,
                {
                  backgroundColor: isDelivered
                    ? theme.success
                    : theme.brandOrange,
                },
              ]}>
              <QuickDropIcon
                name={isDelivered ? 'check' : 'scooter'}
                size={18}
                color="#FFFFFF"
                filled
              />
            </View>
            <View
              style={[
                styles.riderNameTag,
                { backgroundColor: theme.brandDeep },
              ]}>
              <Text style={styles.riderNameTagText}>
                {riderName.split(' ')[0]} · {isDelivered ? 'Here' : `${etaMins}m`}
              </Text>
            </View>
          </Animated.View>
        ) : null}
      </View>

      {/* Live Telemetry Footer Strip */}
      <View
        style={[
          styles.telemetryBar,
          {
            backgroundColor: theme.surfaceAlt,
            borderTopColor: theme.divider,
          },
        ]}>
        <View style={styles.telemetryLeft}>
          <View style={styles.checkpointRow}>
            <QuickDropIcon
              name="pin"
              size={13}
              color={theme.brandOrange}
              filled
            />
            <Text
              numberOfLines={1}
              style={[styles.checkpointText, { color: theme.textPrimary }]}>
              {checkpoint ?? 'Preparing dispatch from Dark Store'}
            </Text>
          </View>
          <Text style={[styles.vehicleText, { color: theme.textSecondary }]}>
            {riderVehicle ?? 'EV Scooter · Chilled Delivery Bag'}
          </Text>
        </View>
        <View
          style={[
            styles.freshBadge,
            { backgroundColor: theme.successSoft },
          ]}>
          <QuickDropIcon name="snowflake" size={11} color={theme.success} />
          <Text style={[styles.freshText, { color: theme.success }]}>
            4°C BAG
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mapCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  canvas: {
    height: 192,
    backgroundColor: '#F3EFE9',
    position: 'relative',
    overflow: 'hidden',
  },
  mapSvgLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  parkLabelRow: {
    position: 'absolute',
    top: 72,
    left: '40%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  parkLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803D',
  },
  streetTagTop: {
    position: 'absolute',
    top: 40,
    right: 12,
    fontSize: 8.5,
    fontWeight: '700',
    color: '#A19C96',
    letterSpacing: 0.6,
  },
  streetTagBottom: {
    position: 'absolute',
    bottom: 10,
    left: 14,
    fontSize: 8.5,
    fontWeight: '700',
    color: '#A19C96',
    letterSpacing: 0.6,
  },
  topOverlayRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  gpsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  gpsDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  gpsText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  autoPill: {
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  autoText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  routeBaseLine: {
    position: 'absolute',
    top: 96,
    height: 4,
    borderRadius: 2,
  },
  routeActiveLine: {
    position: 'absolute',
    top: 96,
    height: 4,
    borderRadius: 2,
  },
  hubPinWrap: {
    position: 'absolute',
    top: 108,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: '#DCD9D3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  homePinWrap: {
    position: 'absolute',
    top: 56,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  riderMarkerWrap: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 8,
  },
  radarRing: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  riderCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  riderNameTag: {
    marginTop: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  riderNameTagText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  telemetryBar: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  telemetryLeft: {
    flex: 1,
    minWidth: 0,
  },
  checkpointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  checkpointText: {
    fontSize: 12.5,
    fontWeight: '800',
    flex: 1,
  },
  vehicleText: {
    fontSize: 11,
    marginTop: 1,
  },
  freshBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  freshText: {
    fontSize: 10,
    fontWeight: '800',
  },
});
