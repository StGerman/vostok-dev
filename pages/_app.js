import "~/styles/style.scss";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import UserContext from "~/lib/UserContext";
import { supabase } from "~/lib/Store";
import { jwtDecode } from "jwt-decode";
import { Toaster } from "~/components/ui/toaster";

export default function SupabaseSlackClone({ Component, pageProps }) {
  const [userLoaded, setUserLoaded] = useState(false);
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const router = useRouter();

  useEffect(() => {
    function saveSession(
      /** @type {Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session']} */
      session
    ) {
      setSession(session);
      const currentUser = session?.user;
      if (session) {
        // See ADR-008 for authentication & role management via JWT claims
        const jwt = jwtDecode(session.access_token);
        currentUser.appRole = jwt.user_role;
        currentUser.workspace_id = jwt.workspace_id; // See ADR-009 for workspace context in JWT claims
      }
      setUser(currentUser ?? null);
      setUserLoaded(!!currentUser);
      if (currentUser) {
        // See ADR-012 for slug-based routing - redirect to /channels/general instead of /channels/1
        router.push("/channels/general");
      }
    }

    supabase.auth.getSession().then(({ data: { session } }) => saveSession(session));

    // See ADR-007 for real-time subscription strategy (auth state changes)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log(session);
      saveSession(session);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      router.push("/");
    }
  };

  return (
    // See ADR-006 for component architecture patterns (context provider structure)
    <UserContext.Provider
      value={{
        userLoaded,
        user,
        signOut,
      }}
    >
      <Component {...pageProps} />
      {/* See ADR-001 for UI framework choice (Shadcn UI components) */}
      <Toaster />
    </UserContext.Provider>
  );
}
