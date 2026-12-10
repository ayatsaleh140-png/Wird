import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import {
  CATEGORIES,
  SunnahCategory,
  SunnahItem,
} from '@/data/sunnahs';
import { CATEGORY_IMAGES } from '@/data/categoryImages';
import { useWird } from '@/context/WirdContext';

export default function AllSunnahsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { sunnahs } = useWird();

  const [selectedCategory, setSelectedCategory] = useState<
    SunnahCategory | 'All'
  >('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const topPadding = Platform.OS === 'web' ? 67 : Math.max(insets.top, 14) + 10;
  const bottomPadding = Platform.OS === 'web' ? 104 : 110;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sunnahs.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [sunnahs, selectedCategory, searchQuery]);

  const renderHeader = () => (
    <View style={[styles.header, { paddingTop: topPadding }]}>
      <View style={styles.titleRow}>
        <View style={styles.titleTextGroup}>
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>
            All Sunnahs
          </Text>
          <Text
            style={[styles.pageSubtitle, { color: colors.mutedForeground }]}
          >
            Authentic narrations from Sahih al-Bukhari & Sahih Muslim
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/add-sunnah')}
          accessibilityLabel="Add Sunnah"
          style={({ pressed }) => [
            styles.addButton,
            {
              backgroundColor: colors.primary,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Feather name="plus" size={19} color={colors.primaryForeground} />
        </Pressable>
      </View>

      {/* Search Bar */}
      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius - 4,
          },
        ]}
      >
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search all Sunnahs..."
          placeholderTextColor={colors.mutedForeground}
          style={[styles.searchInput, { color: colors.foreground }]}
          returnKeyType="search"
        />
        {searchQuery.length > 0 ? (
          <Pressable
            onPress={() => setSearchQuery('')}
            hitSlop={8}
            accessibilityLabel="Clear search"
          >
            <Feather name="x" size={16} color={colors.mutedForeground} />
          </Pressable>
        ) : null}
      </View>

      {/* Category Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
      >
        {(['All', ...CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.categoryPill,
                {
                  backgroundColor: active ? colors.primary : colors.card,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.categoryPillText,
                  {
                    color: active
                      ? colors.primaryForeground
                      : colors.secondaryForeground,
                  },
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList<SunnahItem>
        data={filtered}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={{ paddingBottom: bottomPadding }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <Pressable
              testID={`library-sunnah-${item.id}`}
              onPress={() => router.push(`/sunnah/${item.id}`)}
              style={({ pressed }) => [
                styles.pictureCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                  opacity: pressed ? 0.92 : 1,
                },
              ]}
            >
              <Image
                source={CATEGORY_IMAGES[item.category]}
                style={[
                  styles.thumbnail,
                  { backgroundColor: colors.secondary },
                ]}
                contentFit="cover"
                transition={200}
              />
              <View style={styles.cardBody}>
                <Text
                  style={[styles.cardTitle, { color: colors.foreground }]}
                  numberOfLines={2}
                >
                  {item.title}
                </Text>
                <Text
                  style={[styles.cardSource, { color: colors.brown }]}
                  numberOfLines={1}
                >
                  {item.source}
                </Text>
              </View>
              <Feather
                name="chevron-right"
                size={18}
                color={colors.mutedForeground}
              />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Feather name="search" size={22} color={colors.brown} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No matching Sunnahs
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleTextGroup: {
    flex: 1,
    gap: 3,
  },
  pageTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.6,
  },
  pageSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    paddingVertical: 0,
  },
  categoryScroll: {
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  cardWrap: {
    paddingHorizontal: 20,
    paddingBottom: 11,
  },
  pictureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 10,
    paddingRight: 14,
    gap: 13,
  },
  thumbnail: {
    width: 68,
    height: 68,
    borderRadius: 12,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: 'Inter_600SemiBold',
  },
  cardSource: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  emptyCard: {
    marginHorizontal: 20,
    padding: 28,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});
