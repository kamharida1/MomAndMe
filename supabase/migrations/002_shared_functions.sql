-- Mama & Me — Shared functions, audit triggers, soft-delete helpers

-- ---------------------------------------------------------------------------
-- Audit: auto-maintain updated_at
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Audit: stamp created_by / updated_by from auth context when available
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_audit_user_ids()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.created_by IS NULL THEN
      NEW.created_by := auth.uid();
    END IF;
    NEW.updated_by := COALESCE(NEW.updated_by, auth.uid());
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.updated_by := auth.uid();
    NEW.created_by := OLD.created_by;
  END IF;
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Soft delete: block hard DELETE, convert to soft delete
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.soft_delete_row()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  EXECUTE format(
    'UPDATE %I.%I SET deleted_at = NOW(), deleted_by = $1, updated_at = NOW(), updated_by = $1 WHERE id = $2 AND deleted_at IS NULL',
    TG_TABLE_SCHEMA,
    TG_TABLE_NAME
  ) USING auth.uid(), OLD.id;

  RETURN NULL;
END;
$$;
