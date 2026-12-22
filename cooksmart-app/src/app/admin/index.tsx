/**
 * CookSmart Comprehensive Admin CMS & Operations Portal (`/admin`).
 * Accessible as a Web URL (`https://<domain>/admin`) and on mobile for admins.
 * Manages: Overview KPIs, CMS Hero Banners & Images, Recipes, Users/Roles, and Email Templates.
 */

import { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  CmsBannerRecord,
  cmsRepo,
  EmailTemplateRecord,
  emailRepo,
  recipeRepo,
  UserRecord,
  userRepo,
} from '@/db/repositories';
import { useAuth } from '@/store/auth-store';
import { useRecipeStore } from '@/store/recipe-store';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '@/theme/tokens';
import { RecipeResponse } from '@/types/recipe';

type AdminTab = 'overview' | 'cms' | 'recipes' | 'users' | 'emails';

export default function AdminPortalScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { refreshAll } = useRecipeStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [banners, setBanners] = useState<CmsBannerRecord[]>([]);
  const [recipes, setRecipes] = useState<RecipeResponse[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [emails, setEmails] = useState<EmailTemplateRecord[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // CMS editor state
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerImageUrl, setBannerImageUrl] = useState('');

  // Quick Recipe creator state
  const [newRecipeTitle, setNewRecipeTitle] = useState('');
  const [newRecipeTime, setNewRecipeTime] = useState('20');
  const [newRecipeCategory, setNewRecipeCategory] = useState('Dinner');
  const [newRecipeImage, setNewRecipeImage] = useState('');

  const loadAdminData = useCallback(async () => {
    const [b, r, u, e] = await Promise.all([
      cmsRepo.listBanners(),
      recipeRepo.listAll(),
      userRepo.listAll(),
      emailRepo.listTemplates(),
    ]);
    setBanners(b);
    if (b[0]) {
      setBannerTitle(b[0].title);
      setBannerSubtitle(b[0].subtitle);
      setBannerImageUrl(b[0].image_url);
    }
    setRecipes(r);
    setUsers(u);
    setEmails(e);
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleSaveBanner = async () => {
    await cmsRepo.upsertBanner({
      id: banners[0]?.id ?? 'hero-1',
      title: bannerTitle.trim() || 'CookSmart Featured',
      subtitle: bannerSubtitle.trim(),
      image_url: bannerImageUrl.trim(),
      cta_label: 'Generate AI Recipe',
      target_route: '/(tabs)/ingredients',
      is_active: 1,
      sort_order: 1,
    });
    await Promise.all([loadAdminData(), refreshAll()]);
    setStatusMessage('CMS hero banner & image updated.');
  };

  const handleCreateRecipe = async () => {
    if (!newRecipeTitle.trim()) return;
    const created: RecipeResponse = {
      id: `cms-${Date.now()}`,
      name: newRecipeTitle.trim(),
      cookingTimeMinutes: Math.max(5, Number(newRecipeTime) || 20),
      servings: 2,
      difficulty: 'Easy',
      category: newRecipeCategory.trim() || 'Dinner',
      imageUri: newRecipeImage.trim() || undefined,
      ingredients: [{ item: 'Fresh seasonal ingredients', quantity: '2 cups' }],
      steps: ['Prep ingredients and cook over medium heat until tender.'],
    };
    await recipeRepo.upsert(created, true);
    setNewRecipeTitle('');
    setNewRecipeImage('');
    await Promise.all([loadAdminData(), refreshAll()]);
    setStatusMessage(`Published recipe "${created.name}".`);
  };

  const handleDeleteRecipe = async (id: string) => {
    await recipeRepo.remove(id);
    await Promise.all([loadAdminData(), refreshAll()]);
    setStatusMessage('Recipe removed.');
  };

  const handleToggleUserRole = async (target: UserRecord) => {
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    await userRepo.updateRole(target.id, nextRole);
    await loadAdminData();
    setStatusMessage(`Updated ${target.email} role to ${nextRole}.`);
  };

  const handleToggleUserActive = async (target: UserRecord) => {
    await userRepo.toggleActive(target.id, target.is_active !== 1);
    await loadAdminData();
    setStatusMessage(`Updated ${target.email} status.`);
  };

  const handleSaveEmailTemplate = async (tpl: EmailTemplateRecord) => {
    await emailRepo.updateTemplate(tpl.id, tpl.subject, tpl.body_markdown);
    await loadAdminData();
    setStatusMessage(`Saved "${tpl.slug}" email template.`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.brand}>CookSmart Admin CMS</Text>
            <Text style={styles.subtitle}>Signed in as {user?.email}</Text>
          </View>
          <View style={styles.topActions}>
            <Pressable onPress={() => router.replace('/(tabs)')} style={styles.navBtn}>
              <Text style={styles.navBtnText}>Open App</Text>
            </Pressable>
            <Pressable
              onPress={async () => {
                await logout();
                router.replace('/(auth)/login');
              }}
              style={styles.navBtn}
            >
              <Text style={styles.navBtnText}>Sign Out</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
          {(
            [
              ['overview', 'Overview'],
              ['cms', 'CMS & Images'],
              ['recipes', 'Recipes'],
              ['users', 'Users'],
              ['emails', 'Email Templates'],
            ] as const
          ).map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => {
                setStatusMessage(null);
                setActiveTab(key);
              }}
              style={[styles.tabChip, activeTab === key && styles.tabChipActive]}
            >
              <Text style={[styles.tabText, activeTab === key && styles.tabTextActive]}>
                {label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {statusMessage && (
          <View style={styles.statusBanner}>
            <Text style={styles.statusText}>{statusMessage}</Text>
          </View>
        )}

        {activeTab === 'overview' && (
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>{recipes.length}</Text>
              <Text style={styles.kpiLabel}>Published Recipes</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>{users.length}</Text>
              <Text style={styles.kpiLabel}>Registered Users</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>{banners.length}</Text>
              <Text style={styles.kpiLabel}>CMS Banners</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>{emails.length}</Text>
              <Text style={styles.kpiLabel}>Email Templates</Text>
            </View>
          </View>
        )}

        {activeTab === 'cms' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Home Hero Banner & Featured Image</Text>
            {Boolean(bannerImageUrl) && (
              <Image source={{ uri: bannerImageUrl }} style={styles.previewImage} resizeMode="cover" />
            )}
            <Text style={styles.label}>Banner Headline</Text>
            <TextInput value={bannerTitle} onChangeText={setBannerTitle} style={styles.input} />
            <Text style={styles.label}>Banner Subtitle</Text>
            <TextInput value={bannerSubtitle} onChangeText={setBannerSubtitle} style={styles.input} />
            <Text style={styles.label}>Image URL (HTTPS)</Text>
            <TextInput value={bannerImageUrl} onChangeText={setBannerImageUrl} style={styles.input} />
            <Pressable onPress={handleSaveBanner} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Save CMS Banner</Text>
            </Pressable>
          </View>
        )}

        {activeTab === 'recipes' && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Publish Curated Recipe</Text>
              <TextInput
                value={newRecipeTitle}
                onChangeText={setNewRecipeTitle}
                placeholder="Recipe title..."
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
              <TextInput
                value={newRecipeCategory}
                onChangeText={setNewRecipeCategory}
                placeholder="Category (Breakfast, Lunch, Dinner, Dessert, Vegan)"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
              <TextInput
                value={newRecipeTime}
                onChangeText={setNewRecipeTime}
                keyboardType="number-pad"
                placeholder="Prep time (mins)"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
              <TextInput
                value={newRecipeImage}
                onChangeText={setNewRecipeImage}
                placeholder="Cover image URL (optional)"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
              <Pressable onPress={handleCreateRecipe} style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>Publish Recipe</Text>
              </Pressable>
            </View>

            {recipes.map((r) => (
              <View key={r.id} style={styles.listRow}>
                <View style={styles.listMeta}>
                  <Text style={styles.rowTitle}>{r.name}</Text>
                  <Text style={styles.rowSub}>
                    {r.category} · {r.cookingTimeMinutes} mins · {r.ingredients.length} ingredients
                  </Text>
                </View>
                <Pressable onPress={() => handleDeleteRecipe(r.id)} style={styles.dangerBtn}>
                  <Text style={styles.dangerBtnText}>Delete</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'users' && (
          <View style={styles.section}>
            {users.map((u) => (
              <View key={u.id} style={styles.listRow}>
                <View style={styles.listMeta}>
                  <Text style={styles.rowTitle}>
                    {u.display_name} ({u.role})
                  </Text>
                  <Text style={styles.rowSub}>
                    {u.email} · {u.auth_provider} · {u.is_active === 1 ? 'Active' : 'Suspended'}
                  </Text>
                </View>
                <View style={styles.rowActions}>
                  <Pressable onPress={() => handleToggleUserRole(u)} style={styles.navBtn}>
                    <Text style={styles.navBtnText}>Toggle Role</Text>
                  </Pressable>
                  <Pressable onPress={() => handleToggleUserActive(u)} style={styles.dangerBtn}>
                    <Text style={styles.dangerBtnText}>
                      {u.is_active === 1 ? 'Suspend' : 'Activate'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'emails' && (
          <View style={styles.section}>
            {emails.map((tpl) => (
              <View key={tpl.id} style={styles.card}>
                <Text style={styles.sectionTitle}>Template: {tpl.slug}</Text>
                <Text style={styles.label}>Subject</Text>
                <TextInput
                  value={tpl.subject}
                  onChangeText={(val) =>
                    setEmails((prev) =>
                      prev.map((item) => (item.id === tpl.id ? { ...item, subject: val } : item)),
                    )
                  }
                  style={styles.input}
                />
                <Text style={styles.label}>Body (Markdown / Variables)</Text>
                <TextInput
                  value={tpl.body_markdown}
                  multiline
                  onChangeText={(val) =>
                    setEmails((prev) =>
                      prev.map((item) =>
                        item.id === tpl.id ? { ...item, body_markdown: val } : item,
                      ),
                    )
                  }
                  style={[styles.input, styles.textArea]}
                />
                <Pressable onPress={() => handleSaveEmailTemplate(tpl)} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Save Template</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  container: { padding: spacing.sm, gap: spacing.md, maxWidth: 960, width: '100%', alignSelf: 'center' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs },
  brand: { ...typography.h2, color: colors.primary },
  subtitle: { ...typography.label, color: colors.textMuted },
  topActions: { flexDirection: 'row', gap: spacing.xs },
  navBtn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.chip,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
  },
  navBtnText: { ...typography.label, color: colors.textPrimary },
  tabRow: { gap: spacing.xs },
  tabChip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.elevated,
    justifyContent: 'center',
  },
  tabChipActive: { backgroundColor: colors.primary },
  tabText: { ...typography.label, color: colors.textSecondary },
  tabTextActive: { color: colors.onPrimary, fontWeight: '700' },
  statusBanner: {
    backgroundColor: colors.surface,
    borderColor: colors.accentSuccess,
    borderWidth: 1,
    borderRadius: radius.chip,
    padding: spacing.xs,
  },
  statusText: { ...typography.label, color: colors.accentSuccess },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  kpiCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
  },
  kpiValue: { ...typography.h1, color: colors.primary },
  kpiLabel: { ...typography.label, color: colors.textSecondary },
  section: { gap: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  sectionTitle: { ...typography.h3, color: colors.textPrimary },
  previewImage: { width: '100%', height: 160, borderRadius: radius.chip },
  label: { ...typography.label, color: colors.textSecondary },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.elevated,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.chip,
    paddingHorizontal: spacing.sm,
    minHeight: 44,
  },
  textArea: { minHeight: 96, textAlignVertical: 'top', paddingVertical: spacing.xs },
  primaryBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.chip,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  primaryBtnText: { ...typography.label, color: colors.onPrimary, fontWeight: '700' },
  listRow: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  listMeta: { flex: 1, minWidth: 180 },
  rowTitle: { ...typography.h3, color: colors.textPrimary, fontSize: 16 },
  rowSub: { ...typography.label, color: colors.textMuted },
  rowActions: { flexDirection: 'row', gap: spacing.xs },
  dangerBtn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.chip,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.danger,
    justifyContent: 'center',
  },
  dangerBtnText: { ...typography.label, color: colors.danger },
});
