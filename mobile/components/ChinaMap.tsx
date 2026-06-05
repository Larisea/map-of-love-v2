import React, { useMemo, useState } from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity, Text } from 'react-native';
import Svg, { Path, Circle, G, Defs, Filter, FeGaussianBlur, FeFlood, FeComposite, FeMerge, FeMergeNode, Pattern } from 'react-native-svg';
import { geoMercator, geoPath, geoArea } from 'd3-geo';
import { useRouter } from 'expo-router';
import chinaGeoJson from '../../data/china-geo.json';
import { provinces } from '../../data/provinces';

type Position = [number, number];
type Ring = Position[];

interface GeoFeature {
  type: 'Feature';
  properties: { adcode: number; name: string };
  geometry:
    | { type: 'Polygon'; coordinates: Ring[] }
    | { type: 'MultiPolygon'; coordinates: Ring[][] }
    | { type: string; coordinates: unknown };
}

const adcodeToProvinceId = new Map(provinces.map((province) => [province.adcode, province.id]));
const provinceById = new Map(provinces.map((province) => [province.id, province]));

function fixWinding(feature: GeoFeature): GeoFeature {
  if (geoArea(feature as never) <= 2 * Math.PI) return feature;

  if (feature.geometry.type === 'Polygon') {
    const coordinates = feature.geometry.coordinates as Ring[];
    return {
      ...feature,
      geometry: {
        type: 'Polygon',
        coordinates: coordinates.map((ring) => ring.slice().reverse()),
      },
    };
  }

  if (feature.geometry.type === 'MultiPolygon') {
    const coordinates = feature.geometry.coordinates as Ring[][];
    return {
      ...feature,
      geometry: {
        type: 'MultiPolygon',
        coordinates: coordinates.map((polygon) => polygon.map((ring) => ring.slice().reverse())),
      },
    };
  }

  return feature;
}

const chinaFeatures: GeoFeature[] = (chinaGeoJson.features as GeoFeature[])
  .filter(
    (feature) =>
      adcodeToProvinceId.has(feature.properties.adcode) &&
      (feature.geometry.type === 'Polygon' || feature.geometry.type === 'MultiPolygon'),
  )
  .map(fixWinding);

const colors = {
  cream: '#FAFBF7',
  dim: '#D8DDD8',
  ink: '#5A6670',
  sakura: '#F5DCE0',
  bloom: '#E8B8C2',
  sky: '#A8C8DC',
};

interface ChinaMapProps {
  width?: number;
  height?: number;
  litProvinceIds?: Set<string>;
  onProvincePress?: (id: string) => void;
}

export default function ChinaMap({
  width = Dimensions.get('window').width,
  height = Dimensions.get('window').height * 0.6,
  litProvinceIds = new Set(),
  onProvincePress,
}: ChinaMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const router = useRouter();

  const paths = useMemo(() => {
    const projection = geoMercator().fitExtent(
      [
        [24, 24],
        [width - 24, height - 24],
      ],
      {
        type: 'FeatureCollection',
        features: chinaFeatures,
      } as never,
    );
    const path = geoPath(projection);

    return chinaFeatures.map((feature) => {
      const id = adcodeToProvinceId.get(feature.properties.adcode) ?? '';
      const [cx, cy] = path.centroid(feature as never);

      return {
        id,
        d: path(feature as never) ?? '',
        x: Number(cx.toFixed(3)),
        y: Number(cy.toFixed(3)),
        province: provinceById.get(id),
        lit: litProvinceIds.has(id),
      };
    });
  }, [height, litProvinceIds, width]);

  const handleProvincePress = (id: string) => {
    if (onProvincePress) {
      onProvincePress(id);
    } else {
      router.push(`/province/${id}`);
    }
  };

  return (
    <View style={styles.container}>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <Filter id="visitedGlow" x="-20%" y="-20%" width="140%" height="140%">
            <FeGaussianBlur stdDeviation="4" result="blur" />
            <FeFlood floodColor={colors.bloom} floodOpacity="0.42" />
            <FeComposite in2="blur" operator="in" />
            <FeMerge>
              <FeMergeNode />
              <FeMergeNode in="SourceGraphic" />
            </FeMerge>
          </Filter>
          <Pattern id="softPixelTexture" width="8" height="8" patternUnits="userSpaceOnUse">
            <Path d="M0 0h2v2H0z" fill={colors.cream} opacity="0.26" />
            <Path d="M5 5h1.5v1.5H5z" fill={colors.sky} opacity="0.08" />
          </Pattern>
        </Defs>

        <G shapeRendering="geometricPrecision">
          {paths.map((path) => (
            <Path
              key={`${path.id}-glow`}
              d={path.d}
              fill="none"
              stroke={path.lit ? colors.bloom : 'transparent'}
              strokeWidth={path.lit ? 10 : 0}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={path.lit ? 0.18 : 0}
            />
          ))}

          {paths.map((path) => {
            const isHovered = hoveredId === path.id;

            return (
              <Path
                key={path.id}
                d={path.d}
                fill={path.lit ? colors.sakura : colors.dim}
                fillOpacity={path.lit ? 0.68 : 0.34}
                stroke={path.lit ? colors.bloom : colors.ink}
                strokeOpacity={path.lit ? 0.95 : 0.24}
                strokeWidth={path.lit ? 2.2 : 1.25}
                strokeLinejoin="round"
                onPressIn={() => setHoveredId(path.id)}
                onPressOut={() => setHoveredId((current) => (current === path.id ? null : current))}
                onPress={() => handleProvincePress(path.id)}
              />
            );
          })}

          {paths
            .filter((path) => ['hongkong', 'macau'].includes(path.id))
            .map((path) => (
              <G key={`${path.id}-easy-tap`}>
                <Circle
                  cx={path.x}
                  cy={path.y}
                  r={path.id === 'macau' ? 18 : 24}
                  fill={colors.sakura}
                  fillOpacity={hoveredId === path.id ? 0.22 : 0.08}
                  stroke={colors.bloom}
                  strokeOpacity={hoveredId === path.id ? 0.5 : 0.18}
                  strokeWidth="1.5"
                  onPressIn={() => setHoveredId(path.id)}
                  onPressOut={() => setHoveredId((current) => (current === path.id ? null : current))}
                  onPress={() => handleProvincePress(path.id)}
                />
                <Circle
                  cx={path.x}
                  cy={path.y}
                  r="3.5"
                  fill={colors.bloom}
                  opacity="0.55"
                  pointerEvents="none"
                />
              </G>
            ))}

          {paths.map((path) =>
            path.lit ? (
              <Path
                key={`${path.id}-inner`}
                d={path.d}
                fill="url(#softPixelTexture)"
                stroke={colors.cream}
                strokeOpacity="0.9"
                strokeWidth="1"
                pointerEvents="none"
              />
            ) : null,
          )}
        </G>
      </Svg>

      {hoveredId && (
        <View
          style={[
            styles.tooltip,
            {
              left: paths.find((p) => p.id === hoveredId)?.x ?? 0,
              top: paths.find((p) => p.id === hoveredId)?.y ?? 0,
            },
          ]}
        >
          <View style={styles.tooltipDot} />
          <Text style={styles.tooltipText}>
            {paths.find((p) => p.id === hoveredId)?.province?.name}
          </Text>
          <Text style={styles.tooltipTextEn}>
            {paths.find((p) => p.id === hoveredId)?.province?.nameEn}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  tooltip: {
    position: 'absolute',
    backgroundColor: 'rgba(250, 251, 247, 0.9)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(216, 221, 216, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#5A6670',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 30,
    elevation: 5,
    transform: [{ translateX: 14 }, { translateY: -20 }],
  },
  tooltipDot: {
    width: 8,
    height: 8,
    backgroundColor: colors.bloom,
    marginRight: 8,
    borderRadius: 2,
  },
  tooltipText: {
    fontSize: 14,
    color: colors.ink,
    fontWeight: '500',
  },
  tooltipTextEn: {
    fontSize: 12,
    color: 'rgba(90, 102, 112, 0.6)',
    marginLeft: 8,
  },
});
