export interface UserData {
  _id: string;
  name: string;
  fullName?: string;
  email?: string;
  gender?: "male" | "female" | "other" | "";
  profilePic?: string;
  isAccountVerified: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  userData?: UserData;
  data?: T;
}

export interface AppContextType {
  backendUrl: string;
  isLoggedIn: boolean;
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
  userData: UserData | null;
  setUserData: React.Dispatch<React.SetStateAction<UserData | null>>;
  getUserData: () => Promise<void>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface EditProfilePayload {
  fullName?: string;
  gender?: string;
}
