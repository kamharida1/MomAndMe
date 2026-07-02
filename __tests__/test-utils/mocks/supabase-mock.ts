type Row = Record<string, unknown>;

const tables: Record<string, Row[]> = {
  profiles: [],
  children: [],
  notifications: [],
  push_tokens: [],
};

function filterRows(table: string, match: Partial<Row>) {
  return (
    tables[table]?.filter((row) =>
      Object.entries(match).every(([key, value]) => row[key] === value)
    ) ?? []
  );
}

export const supabaseMock = {
  auth: {
    getSession: jest.fn(async () => ({ data: { session: null }, error: null })),
    getUser: jest.fn(async () => ({ data: { user: null }, error: null })),
    signInWithPassword: jest.fn(),
    signUp: jest.fn(),
    signOut: jest.fn(async () => ({ error: null })),
    onAuthStateChange: jest.fn(() => ({
      data: { subscription: { unsubscribe: jest.fn() } },
    })),
    resetPasswordForEmail: jest.fn(),
    resend: jest.fn(),
    updateUser: jest.fn(),
    setSession: jest.fn(),
  },
  from: jest.fn((table: string) => ({
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        single: jest.fn(async () => ({ data: filterRows(table, {})[0] ?? null, error: null })),
        maybeSingle: jest.fn(async () => ({ data: filterRows(table, {})[0] ?? null, error: null })),
      })),
      order: jest.fn(() => ({
        limit: jest.fn(async () => ({ data: tables[table] ?? [], error: null })),
      })),
    })),
    upsert: jest.fn(async () => ({ error: null })),
    insert: jest.fn(async () => ({ error: null })),
    update: jest.fn(() => ({
      eq: jest.fn(async () => ({ error: null })),
    })),
    delete: jest.fn(() => ({
      eq: jest.fn(async () => ({ error: null })),
    })),
  })),
  functions: {
    invoke: jest.fn(async () => ({ data: {}, error: null })),
  },
  __seed(table: string, rows: Row[]) {
    tables[table] = rows;
  },
  __reset() {
    for (const key of Object.keys(tables)) tables[key] = [];
    jest.clearAllMocks();
  },
};
