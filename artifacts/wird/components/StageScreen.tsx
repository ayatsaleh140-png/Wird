import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import { useColors } from '@/hooks/useColors';
import {
  CATEGORIES,
  ProgressStage,
  STAGE_META,
  SunnahCategory,
  SunnahItem,
} from '@/data/sunnahs';
import { useWird } from '@/context/WirdContext';
import { WirdHeader } from '@/components/WirdHeader';
import { SunnahCard } from '@/components/SunnahCard';

interface StageScreenProps {
  stage: ProgressStage;
  showFullVerse?: boolean;
}

export function StageScreen({
  stage,
  showFullVerse = false,
}: StageScreenProps) {
  const colors = useColors();
  const { sunnahs, isLoading } = useWird();

  const [selectedCategory, setSelectedCategory] = useState<
    SunnahCategory | 'All'
  >('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const meta = STAGE_META[stage];

  const stageItems = useMemo(
    () => sunnahs.filter((s) => s.stage === stage),
    [sunnahs, stage],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stageItems.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q)
      );
    });
  }, [stageItems, selectedCategory, searchQuery]);

  const bottomPadding = Platform.OS === 'web' ? 104 : 110;

  const renderHeader = () => (
    <View>
      <WirdHeader stage={stage} showFullVerse={showFullVerse} />

      {/* Search Input */}
      <View style={styles.searchWrapper}>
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
            placeholder="Search Sunnahs, Bukhari, Muslim..."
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
      </View>

      {/* Category Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
      >
        {(['All', ...CATEGORIES] as const).map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={({ pressed }) => [
                styles.categoryPill,
                {
                  backgroundColor: isActive ? colors.primary : colors.card,
                  borderColor: isActive ? colors.primary : colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.categoryPillText,
                  {
                    color: isActive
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

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      );
    }

    const isFiltered = selectedCategory !== 'All' || searchQuery.trim().length > 0;
    return (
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
        <View
          style={[
            styles.emptyIconCircle,
            { backgroundColor: colors.secondary },
          ]}
        >
          <Feather
            name={isFiltered ? 'search' : meta.icon}
            size={22}
            color={colors.brown}
          />
        </View>
        <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
          {isFiltered ? 'No matching Sunnahs' : meta.emptyTitle}
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
          {isFiltered
            ? 'Try clearing your search or selecting All categories.'
            : meta.emptySubtitle}
        </Text>
      </View>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList<SunnahItem>
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <SunnahCard item={item} />
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={{ paddingBottom: bottomPadding }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  searchWrapper: {
    paddingHorizontal: 18,
    paddingBottom: 10,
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
    paddingHorizontal: 18,
    paddingBottom: 14,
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
  cardWrapper: {
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    marginHorizontal: 18,
    marginTop: 8,
    padding: 26,
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
});
