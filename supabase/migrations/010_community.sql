-- Mama & Me — Community posts and comments

CREATE TABLE public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  category public.community_category NOT NULL DEFAULT 'general',
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  likes_count INT NOT NULL DEFAULT 0,
  comments_count INT NOT NULL DEFAULT 0,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT community_posts_content_not_blank CHECK (btrim(content) <> ''),
  CONSTRAINT community_posts_content_length CHECK (char_length(content) <= 2000),
  CONSTRAINT community_posts_likes_non_negative CHECK (likes_count >= 0),
  CONSTRAINT community_posts_comments_non_negative CHECK (comments_count >= 0)
);

CREATE INDEX community_posts_category_created_idx
  ON public.community_posts (category, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX community_posts_user_id_idx
  ON public.community_posts (user_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE TRIGGER community_posts_set_updated_at
  BEFORE UPDATE ON public.community_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER community_posts_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.community_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER community_posts_soft_delete
  BEFORE DELETE ON public.community_posts
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

CREATE TABLE public.community_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES public.community_comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT community_comments_content_not_blank CHECK (btrim(content) <> ''),
  CONSTRAINT community_comments_content_length CHECK (char_length(content) <= 1000),
  CONSTRAINT community_comments_not_self_parent CHECK (
    parent_comment_id IS NULL OR parent_comment_id <> id
  )
);

CREATE INDEX community_comments_post_created_idx
  ON public.community_comments (post_id, created_at)
  WHERE deleted_at IS NULL;

CREATE INDEX community_comments_user_id_idx
  ON public.community_comments (user_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE TRIGGER community_comments_set_updated_at
  BEFORE UPDATE ON public.community_comments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER community_comments_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.community_comments
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER community_comments_soft_delete
  BEFORE DELETE ON public.community_comments
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

CREATE OR REPLACE FUNCTION public.increment_post_comments_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.deleted_at IS NULL THEN
    UPDATE public.community_posts
    SET comments_count = comments_count + 1,
        updated_at = NOW()
    WHERE id = NEW.post_id
      AND deleted_at IS NULL;
  ELSIF TG_OP = 'UPDATE' AND OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN
    UPDATE public.community_posts
    SET comments_count = GREATEST(comments_count - 1, 0),
        updated_at = NOW()
    WHERE id = NEW.post_id
      AND deleted_at IS NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER community_comments_increment_count
  AFTER INSERT OR UPDATE OF deleted_at ON public.community_comments
  FOR EACH ROW EXECUTE FUNCTION public.increment_post_comments_count();

CREATE TABLE public.community_likes (
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

CREATE INDEX community_likes_user_id_idx
  ON public.community_likes (user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.increment_post_likes_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.community_posts
    SET likes_count = likes_count + 1, updated_at = NOW()
    WHERE id = NEW.post_id AND deleted_at IS NULL;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.community_posts
    SET likes_count = GREATEST(likes_count - 1, 0), updated_at = NOW()
    WHERE id = OLD.post_id AND deleted_at IS NULL;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER community_likes_count
  AFTER INSERT OR DELETE ON public.community_likes
  FOR EACH ROW EXECUTE FUNCTION public.increment_post_likes_count();
