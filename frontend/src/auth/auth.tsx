import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Role = "ADMIN" | "MANAGEMENT" | "EMPLOYEE";

export type ManagementPermission =
  | "employee_profile"
  | "attendance"
  | "task_progress"
  | "production_quality"
  | "leave_records";

export type AuthUser = {
  name: string;
  email: string;
  role: Role;
  permissions: ManagementPermission[];
  employeeId?: string;
  designation?: string;
  department?: string;
  shift?: string;
};

export type Account = AuthUser & {
  password: string;
  active: boolean;
  createdAt: string;
};

type NewAccount = Omit<Account, "createdAt">;

type AuthContextValue = {
  user: AuthUser | null;
  accounts: Account[];
  login: (email: string, password: string) => string | undefined;
  logout: () => void;
  createAccount: (account: NewAccount) => string | undefined;
  toggleAccount: (email: string) => void;
};

const roleLabel: Record<Role, string> = {
  ADMIN: "Admin / Owner",
  MANAGEMENT: "Management",
  EMPLOYEE: "Employee",
};

export { roleLabel };

const initialAccounts: Account[] = [
  {
    name: "Alex Richardson",
    email: "admin@workforge.com",
    password: "admin",
    role: "ADMIN",
    permissions: [],
    designation: "Admin / Owner",
    active: true,
    createdAt: "2026-11-01",
  },
  {
    name: "Jordan Lee",
    email: "manager@workforge.com",
    password: "manager",
    role: "MANAGEMENT",
    permissions: [
      "employee_profile",
      "attendance",
      "task_progress",
      "production_quality",
      "leave_records",
    ],
    employeeId: "MGT-001",
    designation: "Operations Manager",
    department: "Management",
    active: true,
    createdAt: "2026-11-01",
  },
  {
    name: "Aarav Patil",
    email: "employee@workforge.com",
    password: "employee",
    role: "EMPLOYEE",
    permissions: [],
    employeeId: "WF-EMP-0248",
    designation: "Production Associate",
    department: "Assembly",
    active: true,
    createdAt: "2026-11-01",
    shift: "General Shift · 9:00 AM – 5:00 PM",
  },
];

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
  const [user, setUser] = useState<AuthUser | null>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accounts,
      login: (email, password) => {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPassword = password.trim();

  const account = accounts.find(
    (candidate) =>
      candidate.email.trim().toLowerCase() === normalizedEmail &&
      candidate.password === normalizedPassword,
  );

  if (!account) return "Invalid email or password.";
  if (!account.active) return "This account is inactive.";

  setUser({
    name: account.name,
    email: account.email,
    role: account.role,
    permissions: account.permissions,
    employeeId: account.employeeId,
    designation: account.designation,
    department: account.department,
    shift: account.shift,
  });

  return undefined;
},
      logout: () => setUser(null),
      createAccount: (account) => {
        const email = account.email.trim().toLowerCase();
        if (
          !email ||
          accounts.some((existing) => existing.email.toLowerCase() === email)
        ) {
          return "An account with this email already exists.";
        }

        const createdAccount: Account = {
          ...account,
          email,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        setAccounts((current) => [...current, createdAccount]);
        return undefined;
      },
      toggleAccount: (email) => {
        setAccounts((current) =>
          current.map((account) =>
            account.email === email
              ? { ...account, active: !account.active }
              : account,
          ),
        );
      },
    }),
    [accounts, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return value;
}
