import {
    createDonorProfile,
    fetchDonorProfile,
    SignUpDonorParams,
    updateDonorProfile,
} from "../../api/auth";
import { supabase } from "../../api/supabase";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {
    clearAuthError,
    setAuthFailure,
    setAuthStart,
    setAuthSuccess,
    setProfileSuccess,
    setSignOutSuccess,
} from "./authSlice";

export function useAuth() {
  const auth = useAppSelector((state) => state.auth);
  return auth;
}

export function useAuthActions() {
  const dispatch = useAppDispatch();

  /**
   * Initialize Auth Listener
   * Listens to Supabase auth events and syncs with Redux state.
   */
  const initializeAuth = () => {
    dispatch(setAuthStart());

    // Check active session first
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        try {
          const profile = await fetchDonorProfile(session.user.id);
          dispatch(
            setAuthSuccess({
              user: {
                id: session.user.id,
                email: session.user.email ?? "",
              },
              profile,
            })
          );
        } catch (err: any) {
          dispatch(
            setAuthSuccess({
              user: {
                id: session.user.id,
                email: session.user.email ?? "",
              },
              profile: null, // User is logged in but profile load failed
            })
          );
        }
      } else {
        dispatch(setSignOutSuccess());
      }
    });

    // Listen to changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          try {
            const profile = await fetchDonorProfile(session.user.id);
            dispatch(
              setAuthSuccess({
                user: {
                  id: session.user.id,
                  email: session.user.email ?? "",
                },
                profile,
              })
            );
          } catch (err: any) {
            dispatch(
              setAuthSuccess({
                user: {
                  id: session.user.id,
                  email: session.user.email ?? "",
                },
                profile: null,
              })
            );
          }
        } else {
          dispatch(setSignOutSuccess());
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  };

  /**
   * Log In with Email & Password
   */
  const logIn = async (email: string, password: string) => {
    dispatch(setAuthStart());
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      dispatch(setAuthFailure(error.message));
      throw error;
    }

    if (data?.user) {
      try {
        const profile = await fetchDonorProfile(data.user.id);
        dispatch(
          setAuthSuccess({
            user: {
              id: data.user.id,
              email: data.user.email ?? "",
            },
            profile,
          })
        );
        return { user: data.user, profile };
      } catch (err: any) {
        dispatch(setAuthFailure(err.message));
        throw err;
      }
    }
  };

  /**
   * Register a new account and create an accompanying donor profile
   */
  const signUp = async (
    email: string,
    password: string,
    donorParams: SignUpDonorParams
  ) => {
    dispatch(setAuthStart());
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      dispatch(setAuthFailure(error.message));
      throw error;
    }

    if (data?.user) {
      try {
        // Create the donor profile connected to this new user's ID
        const profile = await createDonorProfile(data.user.id, donorParams);
        dispatch(
          setAuthSuccess({
            user: {
              id: data.user.id,
              email: data.user.email ?? "",
            },
            profile,
          })
        );
        return { user: data.user, profile };
      } catch (err: any) {
        dispatch(setAuthFailure(err.message));
        throw err;
      }
    }
  };

  /**
   * Sign Out
   */
  const logOut = async () => {
    dispatch(setAuthStart());
    const { error } = await supabase.auth.signOut();
    if (error) {
      dispatch(setAuthFailure(error.message));
      throw error;
    }
    dispatch(setSignOutSuccess());
  };

  /**
   * Toggle Availability Status
   */
  const toggleAvailability = async (available: boolean) => {
    const state = useAppSelector.toString(); // Just referencing the selector
    // We get the current user ID internally from the dispatch state context if needed
    // But it's simpler to pass user id or let supabase fetch it.
    // Supabase allows us to update the profile table directly.
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No active user session");

    try {
      const updatedProfile = await updateDonorProfile(user.id, { available });
      dispatch(setProfileSuccess(updatedProfile));
      return updatedProfile;
    } catch (err: any) {
      throw err;
    }
  };

  /**
   * Update Profile Details
   */
  const updateProfile = async (updates: Partial<SignUpDonorParams>) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No active user session");

    let locationString: string | undefined = undefined;
    if (updates.latitude !== undefined && updates.longitude !== undefined) {
      locationString = JSON.stringify({
        type: "Point",
        coordinates: [updates.longitude, updates.latitude],
      });
    }

    try {
      const updatedProfile = await updateDonorProfile(user.id, {
        name: updates.name,
        phone: updates.phone,
        blood_group: updates.bloodGroup,
        age: updates.age,
        gender: updates.gender,
        city: updates.city,
        ...(locationString !== undefined ? { location: locationString } : {}),
      });
      dispatch(setProfileSuccess(updatedProfile));
      return updatedProfile;
    } catch (err: any) {
      throw err;
    }
  };

  return {
    initializeAuth,
    logIn,
    signUp,
    logOut,
    toggleAvailability,
    updateProfile,
    clearError: () => dispatch(clearAuthError()),
  };
}
