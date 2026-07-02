import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RESOURCE_LIMITS } from '@/core/limits';
import { trimNewest } from '@/shared/utils/bounded-collection';
import { INPUT_LIMITS, sanitizeText } from '@/shared/utils/input-safety';
import { runMockSeed } from '@/core/config/mock-data';
import { useAuthStore } from '@/core/stores';
import type { CommunityCategory } from '@/features/community/data/community-data';
import { MOCK_IDS } from '@/mock-data/personas';

export interface CommunityPost {
  id: string;
  author: string;
  authorId: string;
  isAnonymous: boolean;
  content: string;
  category: CommunityCategory;
  likes: number;
  likedByMe: boolean;
  commentCount: number;
  createdAt: string;
  savedByMe: boolean;
  photoUri?: string | null;
}

export interface CommunityComment {
  id: string;
  postId: string;
  author: string;
  authorId: string;
  content: string;
  likes: number;
  createdAt: string;
  replyToId?: string;
}

const ME_ID = 'me';

function buildCommunitySeed() {
  const { MOCK_WORLD } = require('@/mock-data/world') as typeof import('@/mock-data/world');
  const userId = useAuthStore.getState().user?.id;
  if (userId && MOCK_WORLD.communityByUserId[userId]) {
    return MOCK_WORLD.communityByUserId[userId];
  }
  return MOCK_WORLD.communityByUserId[MOCK_IDS.mothers.maya];
}

interface CommunityStore {
  posts: CommunityPost[];
  comments: CommunityComment[];
  seedIfEmpty: () => void;
  getPosts: (category?: CommunityCategory) => CommunityPost[];
  getPost: (id: string) => CommunityPost | null;
  getComments: (postId: string) => CommunityComment[];
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  addComment: (postId: string, content: string, authorName?: string, replyToId?: string) => void;
  createPost: (input: {
    content: string;
    category: CommunityCategory;
    isAnonymous: boolean;
    authorName: string;
    photoUri?: string | null;
  }) => string;
  getMyPosts: () => CommunityPost[];
  getMyComments: () => CommunityComment[];
  getSavedPosts: () => CommunityPost[];
  deletePost: (id: string) => void;
}

export const useCommunityStore = create<CommunityStore>()(
  persist(
    (set, get) => ({
      posts: [],
      comments: [],
      seedIfEmpty: () => {
        runMockSeed(() => {
          if (get().posts.length === 0) {
            const seed = buildCommunitySeed();
            set({ posts: seed.posts, comments: seed.comments });
          }
        });
      },
      getPosts: (category = 'all') => {
        const list = [...get().posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        if (category === 'all') return list;
        return list.filter((p) => p.category === category);
      },
      getPost: (id) => get().posts.find((p) => p.id === id) ?? null,
      getComments: (postId) =>
        get()
          .comments.filter((c) => c.postId === postId)
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      toggleLike: (postId) =>
        set({
          posts: get().posts.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  likedByMe: !p.likedByMe,
                  likes: Math.max(0, p.likedByMe ? p.likes - 1 : p.likes + 1),
                }
              : p
          ),
        }),
      toggleSave: (postId) =>
        set({
          posts: get().posts.map((p) =>
            p.id === postId ? { ...p, savedByMe: !p.savedByMe } : p
          ),
        }),
      addComment: (postId, content, authorName = 'You', replyToId) => {
        if (!get().posts.some((p) => p.id === postId)) return;
        const safeContent = sanitizeText(content.trim(), INPUT_LIMITS.COMMENT_MAX);
        if (!safeContent) return;

        const comment: CommunityComment = {
          id: `c-${Date.now()}`,
          postId,
          author: sanitizeText(authorName, INPUT_LIMITS.NAME_MAX) || 'You',
          authorId: ME_ID,
          content: safeContent,
          likes: 0,
          createdAt: new Date().toISOString(),
          replyToId,
        };
        set({
          comments: trimNewest([...get().comments, comment], RESOURCE_LIMITS.COMMUNITY_COMMENTS_MAX),
          posts: get().posts.map((p) =>
            p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p
          ),
        });
      },
      createPost: ({ content, category, isAnonymous, authorName, photoUri }) => {
        const safeContent = sanitizeText(content.trim(), INPUT_LIMITS.POST_MAX);
        if (!safeContent) {
          throw new Error('Post content is required.');
        }

        const id = `p-${Date.now()}`;
        const post: CommunityPost = {
          id,
          author: isAnonymous ? 'Anonymous' : sanitizeText(authorName, INPUT_LIMITS.NAME_MAX) || 'You',
          authorId: ME_ID,
          isAnonymous,
          content: safeContent,
          category: category === 'all' ? 'newborn' : category,
          likes: 0,
          likedByMe: false,
          commentCount: 0,
          createdAt: new Date().toISOString(),
          savedByMe: false,
          photoUri: photoUri ?? null,
        };
        set({ posts: trimNewest([post, ...get().posts], RESOURCE_LIMITS.COMMUNITY_POSTS_MAX) });
        return id;
      },
      getMyPosts: () => get().posts.filter((p) => p.authorId === ME_ID),
      getMyComments: () => get().comments.filter((c) => c.authorId === ME_ID),
      getSavedPosts: () => get().posts.filter((p) => p.savedByMe),
      deletePost: (id) =>
        set({
          posts: get().posts.filter((p) => p.id !== id),
          comments: get().comments.filter((c) => c.postId !== id),
        }),
    }),
    { name: 'mama-me-community', storage: createJSONStorage(() => AsyncStorage) }
  )
);
